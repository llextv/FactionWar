import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("enter-game").setDescription("Enter to the game"),
  async execute(interaction) {
    await runCommand(interaction, () => initGame.enterGame(interaction));
  },
}

export default command;