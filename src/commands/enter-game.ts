import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";


export default {
  data: new SlashCommandBuilder().setName("enter-game").setDescription("Enter to the game"),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    initGame.enterGame(interaction);
  }
}