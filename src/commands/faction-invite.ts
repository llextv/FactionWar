import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("faction-invite").setDescription("Invite player to your faction").addUserOption((o) => o.setName("user").setDescription("Player to invite").setRequired(true)),
  async execute(interaction) {
    await runCommand(interaction, () => factionGame.inviteInFaction(interaction));
  },
}

export default command;