import { SlashCommandBuilder } from "discord.js";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";
import itemGame from "../api/item.game";


const command: Command = {
  data: new SlashCommandBuilder().setName("inventory").setDescription("See the inventory"),
  async execute(interaction) {
    await runCommand(interaction, () => itemGame.inventory(interaction));
  },
}

export default command;