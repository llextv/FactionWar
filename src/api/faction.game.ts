import { ChatInputCommandInteraction, Colors, EmbedBuilder, PermissionFlagsBits, User } from "discord.js";
import { Faction } from "../types/Faction";
import { prisma } from "../lib/prisma";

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

export default {createFaction};