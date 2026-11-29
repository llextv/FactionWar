import { AutocompleteInteraction, ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import assaultGame from "../api/assault.game";
import { runCommand } from "../lib/helpers";
import { Command } from "../types/Command";

const command: Command = {
  data: new SlashCommandBuilder().setName("make-assault").setDescription("Make an assault").addStringOption((o) => o.setName("war").setDescription("Concerned war").setRequired(true).setAutocomplete(true)),
  async execute(interaction){
    await runCommand(interaction, () => assaultGame.makeAssault(interaction));
  },
  async autocomplete(interaction){
    await assaultGame.autoCompleteWars(interaction);
  }
}

export default command;