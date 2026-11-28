import { ChannelType, ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, User } from "discord.js";
import { Faction } from "../types/Faction";
import { prisma } from "../lib/prisma";
import { fetchMember, gameEmbed, GameError, getGuild, getPlayer } from "../lib/helpers";

const VIEW = PermissionFlagsBits.ViewChannel;
const SEND = PermissionFlagsBits.SendMessages;
const readWrite = (id: string) => ({id, allow: [VIEW,SEND]});
const readOnly = (id: string) => ({id, allow: [VIEW], deny: [SEND]});


const createFaction = async(interaction: ChatInputCommandInteraction) => {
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

const disbandFaction = async(interaction: ChatInputCommandInteraction) => {
  try{
    const user = interaction.user;
    const factionId = interaction.options.getString("factionId");

    const member = await interaction.guild?.members.fetch(user.id);
    if(!member) return await interaction.editReply({content: "Member not found. Code: MEMBER_NOT_FOUND"});
    
    if(!member?.roles.cache.some(role => role.name === adminRoleName)) return await interaction.editReply({content: "You dont have admin permission. Code: NO_PERMISSION"});

    let faction = await prisma.faction.findUnique({
      where: {
        id: String(factionId || "")
      }
    });

    if(!faction) return await interaction.editReply({content: "Faction not found. Code: FACTION_NOT_FOUND"});

    let factionRoleMember = await interaction.guild?.roles.fetch(faction.memberRoleId);
    let factionRoleOfficier = await interaction.guild?.roles.fetch(faction.officierRoleId);
    let factionRoleChief = await interaction.guild?.roles.fetch(faction.chiefRoleId);

    if(!factionRoleMember || !factionRoleOfficier || !factionRoleChief) return await interaction.editReply({content: "Faction roles not found Code: FACTION_ROLE_NOT_FOUND"});

    let factionBankChannel = await interaction.guild?.channels.fetch(faction.bankChannelId);
    let factionGeneralChannel = await interaction.guild?.channels.fetch(faction.discussChannelId);
    let factionWarChannel = await interaction.guild?.channels.fetch(faction.warChannelId);

    if(!factionBankChannel || !factionGeneralChannel || !factionWarChannel) return await interaction.editReply({content: "Faction channels not found. Code: FACTION_CHANNEL_NOT_FOUND"});
    
    await factionRoleMember.delete("Faction disband");
    await factionRoleOfficier.delete("Faction disband");
    await factionRoleChief.delete("Faction disband");

    await factionBankChannel.delete("Faction disband");
    await factionGeneralChannel.delete("Faction disband");
    await factionWarChannel.delete("Faction disband");

    await prisma.faction.delete({
      where: {
        id: String(factionId || "")
      }
    });
  }catch(error){
    console.error(error);
  }
}

const myFaction = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    
    let faction = await prisma.player.findUnique({
      where: {
        userId: user.id
      },
      include: {
        faction: true
      }
    });

    if(!faction) return await interaction.editReply({content: "Your are not in a faction. ERROR: ERROR_NOT_IN_FACTION"});

    let embed = await new EmbedBuilder().setTitle("Your faction").setFooter({text: '~~ Official by governement ~~'}).addFields([
      {name: "Faction Name", value: String(faction.faction?.name)},
      {name: "Faction ID", value: String(faction.factionId)}
    ]);

    return await interaction.editReply({embeds: [embed]});
  }catch(error){
    console.error(error);
  }
}

const inviteInFaction = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    let invitedUser = interaction.options.getUser("user");

    if(!user || !invitedUser) return await interaction.editReply({content: "Invalid options. ERROR: INVALID_OPTIONS"});

    let factionUser = await prisma.player.findUnique({
      where: {
        userId: user.id
      },
      include: {
        faction: true
      }
    });

    const member = await interaction.guild?.members.fetch(user.id);
    const invitedMember = await interaction.guild?.members.fetch(invitedUser.id);
    if(!invitedMember) return await interaction.editReply({content: "Invited member not found. ERROR: INVITED_MEMBER_NOT_FOUND"})

    if(!member?.roles.cache.some(role => role.name === (factionUser?.faction?.name + "-officier")) || !member?.roles.cache.some(role => role.name === (factionUser?.faction?.name + "-chief"))) return await interaction.editReply({content: "You have not permission to invite player. ERROR: NO_PERMISSION"});

    let factionInvite = await prisma.player.findUnique({
      where: {
        userId: invitedUser.id
      },
      include: {
        faction: true
      }
    });

    if(!factionInvite) return await interaction.editReply({content: "Member not found. ERROR: MEMBER_NOT_FOUND"});
    if(factionInvite.faction) return await interaction.editReply({content: "Player alrealy have a faction, please leave it first. ERROR: PLAYER_ALREALY_HAVE_FACTION"});

    await prisma.player.update({
      data: {
        factionId: factionUser?.factionId
      },
      where: {
        userId: invitedUser.id
      }
    });
    
    let memberRole = await interaction.guild?.roles.fetch(String((factionInvite?.faction as any)?.memberRoleId));
    if(!memberRole) return await interaction.editReply({content: "Invalid faction configuration. ERROR: INVALID_FACTION_CONFIG"});

    await invitedMember.roles.add(memberRole);

    return await interaction.editReply({content: "Member added successfully"});
  }catch(error){
    console.error(error);
  }
}

export default {createFaction, disbandFaction, myFaction, inviteInFaction};