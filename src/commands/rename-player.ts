import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("rename-player").setDescription("Change your name in game").addStringOption((o) => o.setName("name").setDescription("New name (2 to 32 chars)").setRequired(true).setMinLength(2).setMaxLength(32)),
  async execute(interaction) {
    await runCommand(interaction, () => initGame.renamePlayer(interaction));
  },
}

export default command;