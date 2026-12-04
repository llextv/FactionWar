import { ChatInputCommandInteraction, Colors, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { fetchMember, gameEmbed, GameError, getGuild, getPlayer, requireAdmin } from "../lib/helpers";
import { gameRole } from "..";
import countMess from "./count.game";

const enterGame = async(interaction: ChatInputCommandInteraction) => {
  countMess("OTHER");
  const guild = getGuild(interaction);
  const roleName = gameRole;
  if(!roleName) throw new GameError("Not configured game", "GAME_ROLE_UNDEFINED");
  console.log(roleName);

  const role = (await guild.roles.fetch()).find((r) => r.id === roleName);
  if(!role) throw new GameError("Not configured game", "GAME_ROLE_UNDEFINED");

  const existing = await prisma.player.findUnique({where: {
    userId: interaction.user.id
  }});
  if(existing) throw new GameError("Alrealy registered", "ALREADY_REGISTERED");

  const member = await fetchMember(interaction);

  await prisma.player.create({
    data: {
      userId: interaction.user.id,
      name: interaction.user.displayName,
      gold: 0
    }
  });

  try{
    await member.roles.add(role, "Player is in game");
  }catch(error){
    await prisma.player.delete({
      where: {
        userId: interaction.user.id
      }
    });
    throw error;
  }

  await interaction.editReply({
    embeds: [
      gameEmbed("Welcome to the game", Colors.Green).setDescription(
        "Create your faction with /faction-create or join an existing one"
      )
    ]
  });
}

const deletePlayer = async(interaction: ChatInputCommandInteraction) => {
  countMess("OTHER");
  await requireAdmin(interaction);
  const guild = getGuild(interaction);
  const target = interaction.options.getUser("user", true);

  const player = await prisma.player.findUnique({
    where: {
      userId: target.id
    },
    include: {
      faction: true,
      createdFactions: {
        select: {
          id: true
        }
      }
    }
  });
  if(!player) throw new GameError("This player is not registered in this game", "PLAYER_NOT_FOUND");

  if(player.createdFactions.length > 0){
    throw new GameError("Player is owner of a faction, please disband it before", "PLAYER_OWN_FACTION");
  }
  await prisma.player.delete({where: {
    userId: target.id
  }});

  const member = await guild.members.fetch(target.id).catch(() => null);
  if(member){
    const factionRolesId = player.faction ? [player.faction.memberRoleId, player.faction.officierRoleId, player.faction.chiefRoleId] : [];
    const toRemove = member.roles.cache.filter((role) => role.name === gameRole || factionRolesId.includes(role.id));
    if(toRemove.size > 0) await member.roles.remove(toRemove).catch(console.error);
  }

  await interaction.editReply({content: `${player.name} was removed from game`});
}

const getPlayerFn = async(interaction: ChatInputCommandInteraction) => {
  countMess("OTHER");
  const target = interaction.options.getUser("user") ?? interaction.user;
  const player = await prisma.player.findUnique({
    where: {
      userId: target.id,
    },
    include: {
      faction: true,
    }
  });
  if(!player) throw new GameError("Player is not in the game", "PLAYER_NOT_FOUND");

  const embed = gameEmbed("Player informations", Colors.Fuchsia).setDescription(player.name).addFields(
    {name: "ID", value: player.userId, inline: true},
    {name: "Registered name", value: player.name, inline: true},
    {name: "Faction", value: player.faction?.name ?? "No Faction", inline: true},
    {name: "Gold", value: `${player.gold}$`, inline: true}
  );
  await interaction.editReply({embeds: [embed]});
}

const renamePlayer = async(interaction: ChatInputCommandInteraction) => {
  countMess("OTHER");
  const name = interaction.options.getString("name", true).trim();
  if(name.length < 2 ||name.length > 32) throw new GameError("Name must be from 2 to 32 chars", "INVALID_SIZE_NAME");
  await getPlayer(interaction.user.id);
  await prisma.player.update({
    where: {
      userId: interaction.user.id
    },
    data: {
      name
    }
  });
  await interaction.editReply({
    content: `New name registered: **${name}**`
  })
}

export default {enterGame, deletePlayer, getPlayerFn, renamePlayer}