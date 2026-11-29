import { SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";
import itemGame from "../api/item.game";


const command: Command = {
  data: new SlashCommandBuilder().setName("give-item").setDescription("Give item to other player").addUserOption((o) => o.setName("user").setDescription("Give to player").setRequired(true)).addStringOption((o) => o.setName("item").setDescription("Item").setRequired(true).setAutocomplete(true)).addIntegerOption((o) => o.setName("quantity").setDescription("Quantity").setRequired(true).setMinValue(1)),
  async execute(interaction) {
    await runCommand(interaction, () => itemGame.giveItem(interaction));
  },
  async autocomplete(interaction) {
    await itemGame.autocompleteInventory(interaction);
  },
}

export default command;