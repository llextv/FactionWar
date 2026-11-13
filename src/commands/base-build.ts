import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import baseGame from "../api/base.game";

export default {
  data: new SlashCommandBuilder().setName("base-build").setDescription("Build a new base").addNumberOption((option) => option.setName("distance")).addStringOption((option) => option.setName("tier")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    baseGame.build(interaction);
  }
}