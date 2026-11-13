import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";


export default {
  data: new SlashCommandBuilder().setName("rename-player").setDescription("Rename a player").addStringOption((option) => option.setName("newName")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    initGame.renamePlayer(interaction);
  }
}