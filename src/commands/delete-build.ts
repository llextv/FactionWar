import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import baseGame from "../api/base.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("delete-build").setDescription("Destroy a faction base").addStringOption((o) => o.setName("base").setDescription("Base to destroy").setRequired(true).setAutocomplete(true)),
  async execute(interaction) {
    await runCommand(interaction, () => baseGame.deleteBuild(interaction));
  },
  async autocomplete(interaction) {
    await baseGame.autocompleteBase(interaction);
  },
}

export default command;