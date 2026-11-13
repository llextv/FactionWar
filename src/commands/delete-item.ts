import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import itemGame from "../api/item.game";

export default {
  data: new SlashCommandBuilder().setName("delete-item").setDescription("Delete an item").addNumberOption((option) => option.setName("quantity")).addStringOption((option) => option.setName("itemId")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    itemGame.deleteItem(interaction);
  }
}