import { AutocompleteInteraction, ChatInputCommandInteraction, Colors, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { activeWarsOf, gameEmbed, GameError, getGuild, getPlayerInFaction, sendToChannel } from "../lib/helpers";
import countMess from "./count.game";


const makeAssault = async(interaction: ChatInputCommandInteraction) => {
  const guild = getGuild(interaction);
  const warId = interaction.options.getString("war", true);

  const {player, faction} = await getPlayerInFaction(interaction.user.id);
  const war = await prisma.war.findUnique({
    where: {
      id: warId
    },
    include: {
      attackerFaction: true,
      defenderFaction: true
    }
  });
  if(!war || war.endedAt) throw new GameError("Not recognized war", "WAR_NOT_FOUND");

  if(!(war.attackerFactionId === faction.id || war.defenderFactionId === faction.id)) throw new GameError("Faction not found", "NOT_IN_WAR");

  const pending = await prisma.assault.findFirst({
    where: {
      warId: war.id,
      playerId: player.userId,
      status: "PENDING"
    }
  });
  if(pending) throw new GameError("You alrealy have an assault", "ASSAUT_ALREADY_PENDING");

  const assault = await prisma.assault.create({
    data: {
      warId: war.id, 
      playerId: player.userId
    }
  });
  const embed = gameEmbed("New assault !", Colors.DarkRed).addFields(
    {name: "Started by ", value: `<@${player.userId}> (${faction.name})`},
    {name: "War", value: `${war.attackerFaction.name} vs ${war.defenderFaction.name}`},
    {name: "ID", value: assault.id}
  );

  await sendToChannel(guild, war.attackerFaction.warChannelId, {embeds: [embed]});
  await sendToChannel(guild, war.defenderFaction.warChannelId, {embeds: [embed]});
  countMess("WAR");
  await interaction.editReply({content: "Assault started !!"});
}

const autoCompleteWars = async(interaction: AutocompleteInteraction) => {
  const player = await prisma.player.findUnique({
    where: {
      userId: interaction.user.id
    }
  });
  if(!player?.factionId) return interaction.respond([]);

  const wars:any = await activeWarsOf(player.factionId);
  await interaction.respond(
    wars.slice(0,25).max((w: any) => ({
      name: `${w.attackerFaction.name} vs ${w.defenderFaction.name}`.slice(0,100),
      value: w.id
    }))
  )
}

export default {makeAssault,autoCompleteWars};