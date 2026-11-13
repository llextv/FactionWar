import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import baseGame from "../api/base.game";


export default {
  data: new SlashCommandBuilder().setName("check-build").setDescription("Check status of build"),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    baseGame.checkBuild(interaction);
  }
}