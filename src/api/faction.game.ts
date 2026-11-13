import { ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, User } from "discord.js";
import { Faction } from "../types/Faction";
import { prisma } from "../lib/prisma";

let adminRoleName = process.env.ADMIN_ROLE_NAME;
if(!adminRoleName) throw new Error("Admin Role Name not found");


const createFaction = async(interaction: ChatInputCommandInteraction) => {
  const user = interaction.user;
  const factionName = interaction.options.getString('factionName');
  if(!factionName) return await interaction.editReply({content: "Pas de name de faction défini. Code: NO_FACTION_NAME"})
  if(!interaction.guild) return await interaction.editReply({content: "Game not configured for this guild. Code: INTERACTION_GUILD_ROLE_NOT_FOUND"})

  // create faction role
  const memberRole = await interaction.guild.roles.create({name: factionName + "-member"});
  const officierRole = await interaction.guild.roles.create({name: factionName + "-officier"});
  const chiefRole = await interaction.guild.roles.create({name: factionName + "-chief"});

  // create discussion faction channel
  
  let discussChannel = await interaction.guild.channels.create({name: factionName + "-discuss", permissionOverwrites: [
    {
      id: memberRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
    },
    {
      id: officierRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
    },
    {
      id: chiefRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
    },
    {
      id: interaction.guild.roles.everyone,
      allow: []
    },
  ]});
  // create war faction channel
  let warChannel = await interaction.guild.channels.create({name: factionName + "-war", permissionOverwrites: [
    {
      id: memberRole.id,
      allow: [PermissionFlagsBits.ViewChannel]
    },
    {
      id: officierRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
    },
    {
      id: chiefRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
    },
    {
      id: interaction.guild.roles.everyone,
      allow: []
    },
  ]});
  // create bank faction channel
  let bankChannel = await interaction.guild.channels.create({name: factionName + "-bank", permissionOverwrites: [
    {
      id: memberRole.id,
      allow: [PermissionFlagsBits.ViewChannel]
    },
    {
      id: officierRole.id,
      allow: [PermissionFlagsBits.ViewChannel]
    },
    {
      id: chiefRole.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages]
    },
    {
      id: interaction.guild.roles.everyone,
      allow: []
    },
  ]});

  const bankEmbed = new EmbedBuilder().setColor(Colors.Yellow).setTitle("Banque de " + factionName).setFooter({text: '~~ Official by governement ~~'}).addFields(
    {name: 'Base1', value: '0$'}
  );
  let bankMessage = await bankChannel.send({embeds: [bankEmbed]});

  const warEmbed = new EmbedBuilder().setColor(Colors.Red).setTitle("Démocratie de " + factionName).setFooter({text: '~~ Official by governement ~~'}).addFields(
    {name: "War", value: ""},
    {name: "Alliances", value: ""}
  );
  let warMessage = await warChannel.send({embeds: [warEmbed]});

  await prisma.faction.create({
    data: {
      name: factionName,
      bankChannelId: bankChannel.id,
      chiefRoleId: chiefRole.id,
      discussChannelId: discussChannel.id,
      memberRoleId: memberRole.id,
      officierRoleId: officierRole.id,
      warChannelId: warChannel.id,
      bankMessageId: bankMessage.id,
      createdByPlayerId: user.id,
      warMessageId: warMessage.id,
    }
  });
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