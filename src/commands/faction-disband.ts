import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";


export default {
  data: new SlashCommandBuilder().setName("faction-disband").setDescription("Disband a faction").addStringOption((option) => option.setName('factionId').setDescription('Faction ID to disband')), 
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    factionGame.disbandFaction(interaction);
  }
}