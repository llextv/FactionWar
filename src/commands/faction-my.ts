import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";


export default {
  data: new SlashCommandBuilder().setName("faction").setDescription("My faction informations"),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    factionGame.myFaction(interaction);
  }
}