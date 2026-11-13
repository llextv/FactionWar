import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import warGame from "../api/war.game";


export default {
  data: new SlashCommandBuilder().setName("surrender").setDescription("Surrender from war"),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    warGame.surrender(interaction);
  }
}