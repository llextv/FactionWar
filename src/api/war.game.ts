import { AutocompleteInteraction, ChatInputCommandInteraction, Colors, EmbedBuilder, ModalBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { activeWarsOf, gameEmbed, GameError, getGuild, getPlayerInFaction, requireStaff, sendToChannel } from "../lib/helpers";
import countMess from "./count.game";

function shuffle<T>(array: T[]): T[]{
  const copy = [...array];
  for(let i = copy.length - 1; i>0;i++){
    const j = Math.floor(Math.random() * (i+1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const createWar = async(interaction: ChatInputCommandInteraction) => {
  countMess("WAR");
  const guild = getGuild(interaction);
  const enemyId = interaction.options.getString("enemy", true);
  const reason = interaction.options.getString("reason", true);

  const {faction} = await getPlayerInFaction(interaction.user.id);
  await requireStaff(interaction, faction);
  if(enemyId === faction.id) throw new GameError("You cannot make war with your own faction", "INVALID_FACTION_ENEMIE");

  const enemy = await prisma.faction.findUnique({
    where: {
      id: enemyId
    }
  });
  if(!enemy) throw new GameError("Enemie faction not found", "INVALID_ENEMIE");

  const existing = await prisma.war.findFirst({
    where: {
      endedAt: null,
      OR: [
        {attackerFactionId: faction.id, defenderFactionId: faction.id},
        {attackerFactionId: enemy.id, defenderFactionId: faction.id}
      ]
    }
  });
  if(existing) throw new GameError("You alrealy are in war with this faction", "WAR_ALREALY_EXIST");

  const war = await prisma.war.create({
    data: {
      attackerFactionId: faction.id,
      defenderFactionId: enemy.id
    }
  });

  const embed = gameEmbed("New war !", Colors.Red).addFields(
    {name: "Attacker", value: faction.name, inline: true},
    {name: "Defender", value: enemy.name, inline: true},
    {name: "Reason", value: reason},
    {name: "War ID", value: war.id, inline: true}
  );

  await sendToChannel(guild, faction.warChannelId, {embeds: [embed]});
  await sendToChannel(guild, enemy.warChannelId, {embeds: [embed]});
  await interaction.editReply({content: `You are now in war with **${enemy.name} !**`});
}

const surrender = async(interaction: ChatInputCommandInteraction) => {
  countMess("WAR");
  const guild = getGuild(interaction);
  const enemyId = interaction.options.getString("enemy", true);

  const {faction} = await getPlayerInFaction(interaction.user.id);
  await requireStaff(interaction, faction);

  const war = await prisma.war.findFirst({
    where: {
      endedAt: null,
      OR: [
        {attackerFactionId: faction.id, defenderFactionId: enemyId},
        {attackerFactionId: enemyId, defenderFactionId: faction.id}
      ],
    },
    include: {
      attackerFaction: true, 
      defenderFaction: true
    }
  });
  if(!war) throw new GameError("No actual war with this faction", "WAR_NOT_FOUND");
  const enemy = war.attackerFactionId === faction.id ? war.defenderFaction : war.attackerFaction;

  const bases = await prisma.base.findMany({
    where: {
      factionId: faction.id
    },
    select: {
      id: true
    }
  });
  const num = Math.floor(bases.length / 2);
  const baseIdsDel = shuffle(bases).slice(0, num).map((b) => b.id);

  await prisma.$transaction([
    prisma.war.update({
      where: {
        id: war.id
      },
      data: {
        endedAt: new Date(),
        winnerFactionId: enemy.id
      }
    }),
    prisma.base.deleteMany({
      where: {
        id: {
          in: baseIdsDel
        }
      }
    })
  ]);

  const embed = gameEmbed("Finished war", Colors.Red).addFields(
    {name: "Surrendered faction", value: faction.name, inline: true},
    {name: "Winner", value: enemy.name, inline: true},
    {name: "Destroyed bases", value: String(num)}
  );
  
  await sendToChannel(guild, faction.warChannelId, {embeds: [embed]});
  await sendToChannel(guild, enemy.warChannelId, {embeds: [embed]});
  await interaction.editReply({
    content: `War finished: ${num} bases deleted`
  });
}

const autocompleteEnemies = async(interaction: AutocompleteInteraction) => {
  const player = await prisma.player.findUnique({
    where: {
      userId: interaction.user.id
    }
  });
  if(!player?.factionId) return interaction.respond([]);

  const wars = await activeWarsOf(player.factionId);
  await interaction.respond(
    wars.slice(0,25).map((w) => {
      const e = w.attackerFactionId === player.factionId ? w.defenderFaction : w.attackerFaction;
      return {name: e.name.slice(0,100), value: e.id}
    })
  );
}

export default {surrender, createWar, autocompleteEnemies}