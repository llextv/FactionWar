import { ChatInputCommandInteraction, SlashCommandBuilder, AutocompleteInteraction } from "discord.js";
import baseGame from "../api/base.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("base-build").setDescription("Construct a new base").addIntegerOption((o) => o.setName("distance").setDescription("1 to 100 distance").setRequired(true).setMinValue(1).setMaxValue(100)).addStringOption((o) => o.setName("tier").setDescription("Base type").setRequired(true).setAutocomplete(true)),
  async execute(interaction){
    await runCommand(interaction, () => baseGame.build(interaction));
  },
  async autocomplete(interaction){
    await baseGame.autocompleteBase(interaction);
  }
}

export default command;