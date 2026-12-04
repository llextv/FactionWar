import { ChannelType, ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, User } from "discord.js";
import { Faction } from "../types/Faction";
import { prisma } from "../lib/prisma";
import { fetchMember, gameEmbed, GameError, getGuild, getPlayer, getPlayerInFaction, requireAdmin, requireStaff } from "../lib/helpers";
import countMess from "./count.game";

const VIEW = PermissionFlagsBits.ViewChannel;
const SEND = PermissionFlagsBits.SendMessages;
const readWrite = (id: string) => ({id, allow: [VIEW,SEND]});
const readOnly = (id: string) => ({id, allow: [VIEW], deny: [SEND]});


const createFaction = async(interaction: ChatInputCommandInteraction) => {
  countMess("FACTION");
  const guild = getGuild(interaction);
  const name = interaction.options.getString("name", true).trim();

  if(name.length < 3 || name.length > 20) throw new GameError("Invalid name", "INVALID_FACTION_NAME");

  const player = await getPlayer(interaction.user.id);
  if(player.factionId) throw new GameError("You alrealy have a faction", "ALREALY_IN_FACTION");
  if(await prisma.faction.findUnique({
    where: {name}
  })) throw new GameError("Faction name alrealy taken", "CHANGE_FACTION_NAME");

  const member = await fetchMember(interaction);
  const botId = interaction.client.user.id;

  const everyoneHid = {
    id: guild.roles.everyone.id, 
    deny: [VIEW]
  };
  const botAccess = {
    id: botId,
    allow: [VIEW, SEND, PermissionFlagsBits.EmbedLinks]
  };

  const created: { delete(reason?: string): Promise<unknown>}[] = [];

  try{
    const memberRole = await guild.roles.create({name: `${name}-member`});
    created.push(memberRole);
    const officierRole = await guild.roles.create({name: `${name}-officier`});
    created.push(officierRole);
    const chiefRole = await guild.roles.create({name: `${name}-chief`});
    created.push(chiefRole);

    const discussChannel = await guild.channels.create({
      name: `${name}-discuss`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        everyoneHid,
        botAccess,
        readWrite(memberRole.id),
        readWrite(officierRole.id),
        readWrite(chiefRole.id),
      ],
    });
    created.push(discussChannel);

    const warChannel = await guild.channels.create({
      name: `${name}-war`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        everyoneHid,
        botAccess,
        readOnly(memberRole.id),
        readOnly(officierRole.id),
        readOnly(chiefRole.id),
      ]
    });
    created.push(warChannel);

    const bankChannel = await guild.channels.create({
      name: `${name}-bank`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        everyoneHid,
        botAccess,
        readOnly(memberRole.id),
        readOnly(officierRole.id),
        readWrite(chiefRole.id)
      ]
    });
    created.push(bankChannel);

    const bankMessage = await bankChannel.send({
      embeds: [gameEmbed(`Bank of ${name}`, Colors.Yellow).addFields({name: 'Or', value: "0$"})]
    });

    const warMessage = await warChannel.send({
      embeds: [
        gameEmbed(`Relations of ${name}`, Colors.Red).addFields(
          {name: "Actual War", value: "No"},
          {name: "Alliances", value: "No"}
        )
      ]
    });

    await member.roles.add([memberRole, chiefRole]);
    await prisma.faction.create({
      data: {
        name,
        gold: 0,
        memberRoleId: memberRole.id,
        officierRoleId: officierRole.id,
        chiefRoleId: chiefRole.id,
        discussChannelId: discussChannel.id,
        bankChannelId: bankChannel.id,
        bankMessageId: bankMessage.id,
        warChannelId: warChannel.id,
        warMessageId: warMessage.id,
        createdByPlayerId: player.userId,
        players: {
          connect: {
            userId: player.userId
          }
        }
      }
    });

    await interaction.editReply({
      embeds: [
        gameEmbed("Created faction", Colors.Green).addFields(
          {name: "Name", value: name, inline: true},
          {name: "Chief", value: `<@${player.userId}>`, inline: true},
          {name: "Channels", value: `${discussChannel} ${warChannel}, ${bankChannel}`}
        )
      ]
    })
  }catch(error){
    await Promise.allSettled(created.map((object) => object.delete("Faction creation undo")));
    throw error;
  }
}

const disbandFaction = async(interaction: ChatInputCommandInteraction)=> {
  countMess("FACTION");
  await requireAdmin(interaction);
  const guild = getGuild(interaction);

  const factionId = interaction.options.getString("faction", true);
  const faction = await prisma.faction.findUnique({
    where: {id: factionId}
  });
  if(!faction) throw new GameError("Faction not found", "FACTION_NOT_FOUND");

  await prisma.faction.delete({
    where: {
      id: faction.id
    }
  });
  const reason = "Faction dissolution";
  for(const roleId of [faction.memberRoleId, faction.officierRoleId, faction.chiefRoleId]){
    const role = await guild.roles.fetch(roleId).catch(() => null);
    await role?.delete(reason).catch(console.error);
  }
  for(const channelid of [faction.warChannelId, faction.bankChannelId, faction.discussChannelId]){
    const channel = await guild.channels.fetch(channelid).catch(() => null);
    await channel?.delete(reason).catch(console.error);
  }

  await interaction.editReply({content: `Faction **${faction.name} was disband**`});
}

const myFaction = async(interaction: ChatInputCommandInteraction) => {
  countMess("FACTION");
  const {faction} = await getPlayerInFaction(interaction.user.id);

  const details = await prisma.faction.findUnique({
    where: {
      id: faction.id
    },
    include: {
      _count: {
        select: {
          players: true,
          bases: true
        }
      }
    }
  });
  if(!details) throw new GameError("Faction not found", "FACTION_NOT_FOUND");

  const embed = gameEmbed("My faction", Colors.Blurple).addFields(
    {name: "Name", value: details.name, inline: true},
    {name: "Gold", value: `${details.gold}$`, inline: true},
    {name: "Members", value: String(details._count.players), inline: true},
    {name: "Bases", value: String(details._count.bases), inline: true},
    {name: "Id", value: details.id}
  )
  await interaction.editReply({embeds: [embed]});
}

const inviteInFaction = async(interaction: ChatInputCommandInteraction) => {
  countMess("FACTION");
  const guild = getGuild(interaction);
  const invitedUser = interaction.options.getUser(interaction.user.id, true);

  const {faction} = await getPlayerInFaction(interaction.user.id);
  await requireStaff(interaction, faction);

  if(invitedUser.bot) throw new GameError("You cant invite a bot", "INVALID_BOT");
  const invited = await prisma.player.findUnique({
    where: {
      userId: invitedUser.id
    }
  });
  if(!invited) throw new GameError("This user is not player", "UNFOUND_MEMBER");
  if(invited.factionId) throw new GameError("Player alrealy have a faction", "PLAYER_ALREADY_FACTION");

  const invitedMember = await guild.members.fetch(invitedUser.id).catch(() => null);
  if(!invitedMember) throw new GameError("Not found member on this server", "INVALID_MEMBER");

  const memberRole = await guild.roles.fetch(faction.memberRoleId).catch(() => null);
  if(!memberRole) throw new GameError("Invalid config", "INVALID_FACTION_CONFIG");

  await prisma.player.update({
    where: {
      userId: invitedUser.id
    },
    data: {
      factionId: faction.id
    }
  });

  try{
    await invitedMember.roles.add(memberRole);
  }catch(error){
    await prisma.player.update({
      where: {
        userId: invitedUser.id
      },
      data: {
        factionId: null
      }
    });
    throw error;
  }

  await interaction.editReply({
    content: `${invitedUser} have joined **${faction.name}**`
  });
}


export default {createFaction, disbandFaction, myFaction, inviteInFaction};