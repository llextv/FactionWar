import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import warGame from "../api/war.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("surrender").setDescription("Surrender from a war").addStringOption((o) => o.setName("enemy").setDescription("War who surrender").setRequired(true).setAutocomplete(true)),
  async execute(interaction) {
    await runCommand(interaction, () => warGame.surrender(interaction));
  },
  async autocomplete(interaction) {
    await warGame.autocompleteEnemies(interaction);
  },
}

export default command;