import { ChatInputCommandInteraction } from "discord.js";

const enterGame = async(interaction: ChatInputCommandInteraction) => {
  const user = interaction.user;
  if(!interaction.guild?.roles) return await interaction.editReply({content: "Game not configured for this guild. Code: INTERACTION_GUILD_ROLE_NOT_FOUND"});
  let role = (await interaction.guild?.roles.fetch()).find((role) => role.name === process.env.GAME_ROLE);

  if(!role) return await interaction.editReply({content: "Game not configured for this guild. Code: PLAYER_ROLE_NOT_FOUND"});

  //TODO: make user in DB 

  await interaction.guild.members.addRole({role, user, reason: "User enter in the game"});
};