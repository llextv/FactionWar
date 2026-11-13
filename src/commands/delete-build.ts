import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import baseGame from "../api/base.game";


export default {
  data: new SlashCommandBuilder().setName("delete-build").setDescription("Delete a build").addStringOption((option) => option.setName("baseId")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    baseGame.deleteBuild(interaction);
  }
}