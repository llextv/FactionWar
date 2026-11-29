import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("faction").setDescription("Information about your faction"),
  async execute(interaction) {
    await runCommand(interaction, ()=> factionGame.myFaction(interaction));
  },
}

export default command;