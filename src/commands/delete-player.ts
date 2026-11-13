import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";


export default {
  data: new SlashCommandBuilder().setName("delete-player").setDescription("Delete a player").addUserOption((option) => option.setName("user")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    initGame.deletePlayer(interaction);
  }
}