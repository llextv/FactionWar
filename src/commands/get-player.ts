import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";


export default {
  data: new SlashCommandBuilder().setName("get-player").setDescription("Get player data").addUserOption((option) => option.setName("user")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    initGame.getPlayer(interaction);
  }
}