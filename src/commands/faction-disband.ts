import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";
import { Command } from "../types/Command";
import { factionAutoComplete, runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("faction-disband").setDescription("[ADMIN] Disband a faction").addStringOption((o) => o.setName("faction").setDescription("Faction to disband").setRequired(true).setAutocomplete(true)),
  async execute(interaction) {
    await runCommand(interaction, () => factionGame.disbandFaction(interaction));
  },
  async autocomplete(interaction) {
    await factionAutoComplete(interaction);
  },
}

export default command;