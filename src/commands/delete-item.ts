import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import itemGame from "../api/item.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("delete-item").setDescription("Delete item from inventory").addStringOption((o) => o.setName("item").setDescription("Item").setRequired(true).setAutocomplete(true)).addIntegerOption((o) => o.setName("quantity").setDescription("Quantity").setRequired(true).setMinValue(1)),
  async execute(interaction) {
    await runCommand(interaction, () => itemGame.deleteItem(interaction));
  },
  async autocomplete(interaction) {
    await itemGame.autocompleteInventory(interaction);
  },
}

export default command;