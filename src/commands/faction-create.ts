import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("faction-create").setDescription("Create a faction").addStringOption((o) => o.setName("name").setDescription("Name of the faction (3 to 20 chars)").setRequired(true).setMinLength(3).setMaxLength(20)),
  async execute(interaction) {
    await runCommand(interaction, () => factionGame.createFaction(interaction));
  },
}

export default command;