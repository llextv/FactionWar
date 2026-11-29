import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import initGame from "../api/init.game";
import { Command } from "../types/Command";
import { runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("get-player").setDescription("See player informations").addUserOption((o) => o.setName("user").setDescription("Player")),
  async execute(interaction) {
    await runCommand(interaction, () => initGame.getPlayerFn(interaction));
  },
}
export default command;