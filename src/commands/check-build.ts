import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import baseGame from "../api/base.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("check-build").setDescription("See faction bases"),
  async execute(interaction){
    await runCommand(interaction, ()=> baseGame.checkBuild(interaction));
  }
}

export default command;