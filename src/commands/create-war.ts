import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import warGame from "../api/war.game";


export default {
  data: new SlashCommandBuilder().setName("create-war").setDescription("Create a new war with faction").addStringOption((option) => option.setName("reason")).addStringOption((option) => option.setName("reason")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    warGame.createWar(interaction);
  }
}