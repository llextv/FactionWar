import { ChatInputCommandInteraction } from "discord.js";
import { prisma } from "../lib/prisma";

const enterGame = async(interaction: ChatInputCommandInteraction) => {
  const user = interaction.user;
  if(!interaction.guild?.roles) return await interaction.editReply({content: "Game not configured for this guild. Code: INTERACTION_GUILD_ROLE_NOT_FOUND"});
  let role = (await interaction.guild?.roles.fetch()).find((role) => role.name === process.env.GAME_ROLE);

  if(!role) return await interaction.editReply({content: "Game not configured for this guild. Code: PLAYER_ROLE_NOT_FOUND"});

  await prisma.player.create({
    data: {
      name: user.displayName,
      userId: user.id,
      gold: 0,
    }
  });

  await interaction.guild.members.addRole({role, user, reason: "User enter in the game"});
};

export default {enterGame}