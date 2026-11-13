import { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";
import factionGame from "../api/faction.game";


export default {
  data: new SlashCommandBuilder().setName('faction-invite').setDescription("Invite user in faction").addUserOption((option) => option.setName("user").setDescription("User to invite in faction")),
  async execute(interaction: ChatInputCommandInteraction){
    await interaction.deferReply();
    factionGame.inviteInFaction(interaction);
  }
}