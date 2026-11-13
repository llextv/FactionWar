import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import assaultGame from "../api/assault.game";

export default {
  data: new SlashCommandBuilder().setName("make-assault").setDescription("Make an assault").addStringOption((option) => option.setName("warId")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    assaultGame.makeAssault(interaction);
  }
}