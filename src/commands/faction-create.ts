import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";

export default {
  data: new SlashCommandBuilder().setName("faction-create").setDescription("Create a faction").addStringOption((option) => option.setName('factionName').setDescription('Name of your faction')),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    factionGame.createFaction(interaction);
  }
}