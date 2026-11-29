import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import warGame from "../api/war.game";
import { Command } from "../types/Command";
import { factionAutoComplete, runCommand } from "../lib/helpers";

const command: Command = {
  data: new SlashCommandBuilder().setName("create-war").setDescription("Create faction war").addStringOption((o) => o.setName("enemy").setDescription("Faction enemie").setRequired(true).setAutocomplete(true)).addStringOption((o)=> o.setName("reason").setDescription("War reason").setRequired(true).setMaxLength(200)),
  async execute(interaction){
    await runCommand(interaction, ()=> warGame.createWar(interaction));
  },
  async autocomplete(interaction) {
    await factionAutoComplete(interaction, true);
  },
}

export default command;