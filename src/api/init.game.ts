import { ChatInputCommandInteraction, Colors, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";

let adminRolename = process.env.ADMIN_ROLE_NAME;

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

const deletePlayer = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    let option = interaction.options.getUser("player");

    let member = await interaction.guild?.members.fetch(user);
    if(!member) return await interaction.editReply({content: "Member not found. Error: MEMBER_OPTION_NOT_FOUND"});

    if(!option) return await interaction.editReply({content: "Member option not found. Error: MEMBER_OPTION_NOT_FOUND"});
    if(!member?.roles.cache.some(role => role.name === adminRolename)) return await interaction.editReply({content: "You have not admin permission. Error: NO_ADMIN_PERMISSION"})

    // HERE

    await prisma.player.delete({
      where: {
        userId: option.id
      }
    });

    return await interaction.editReply({content: "Player deleted from the game"});
  }catch(error){
    console.error(error);
  }
}

const getPlayer = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    let options = interaction.options.getUser("user");
    if(!user || !options) return await interaction.editReply({content: "Member not found. ERROR: PLAYER_OPTION_NOT_FOUND"});

    let player = await prisma.player.findUnique({
      where: {
        userId: options.id
      }
    });

    if(!player) return await interaction.editReply({content: "Player not found in the game. ERROR: PLAYER_OPTION_NOT_EXIST"});

    const embed = new EmbedBuilder().setTitle("Player information").setDescription(player.name).setColor(Colors.Fuchsia).addFields([
      {name: "Id", value: player.userId},
      {name: "Registered Name", value: player.name},
      {name: "Faction ID", value: String(player.factionId)},
      {name: "Gold", value: String(player.gold) + "$"}
    ]);

    if(!embed) return await interaction.editReply({content: "Embed not found. ERROR: EMBED_NOT_FOUND"});

    return await interaction.editReply({embeds: [embed]});
  }catch(error){
    console.error(error);
  }
}

const renamePlayer = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    let newName = interaction.options.getString("newName");
    
    if(!user || !newName) return await interaction.editReply({content: "New Name or User not found. ERROR: OPTIONS_NOT_FOUND"});

    await prisma.player.update({
      where: {
        userId: user.id
      },
      data: {
        name: newName
      }
    });

    return await interaction.editReply({content: "New name updated !"});
  }catch(error){
    console.error(error);
  }
};

export default {enterGame, deletePlayer, getPlayer, renamePlayer}