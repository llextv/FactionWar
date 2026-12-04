import { AutocompleteInteraction, Base, ChatInputCommandInteraction, Colors, discordSort, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { BaseType, Player } from "../generated/prisma/client";
import { gameEmbed, GameError, getGuild, getPlayerInFaction, requireStaff, sendToChannel, unixTime } from "../lib/helpers";
import countMess from "./count.game";

const STATUS_LABEL: Record<string,string> = {
  BUILD: "In building",
  WAITING_MATERIALS: "Waiting materials",
  ACTIVE: "Active",
  BREAK: "Destroyed"
}


const build = async(interaction: ChatInputCommandInteraction) => {
  countMess("BASE");
  const distance = interaction.options.getInteger("distance", true);
  const tierInput = interaction.options.getString("tier", true);

  const {player, faction} = await getPlayerInFaction(interaction.user.id);
  await requireStaff(interaction, faction);


  const tier = await prisma.baseType.findFirst({
    where: {
      OR: [
        {id: tierInput},
        {type: tierInput}
      ]
    }
  });
  if(!tier) throw new GameError("Invalid base type", "INVALID_BASE_TIRE");

  const min = tier.time * distance;
  const finishAt = new Date(Date.now() + min * 60000);

  let base: Base | null = null;
  for(let attempt = 0; attempt < 10 && !base; attempt++){
    const angl = Math.random() * Math.PI * 2;
    try{
      base = await prisma.base.create({
        data: {
          x: Math.round(Math.cos(angl) * distance),
          y: Math.round(Math.sin(angl) * distance),
          status: "BUILD",
          finishAt,
          typeId: tier.id,
          factionId: faction.id,
          startedByPlayerId: player.userId
        }
      });
    }catch(error){
      throw new GameError("Game attempt error", String(error));
    }
    if(!base) throw new GameError("No available space at this distance", "NO_SLOT");

    const embed = gameEmbed("Construction lancée", Colors.Blurple).addFields(
      { name: "Type de base", value: tier.type, inline: true },
      { name: "Position", value: `x=${base.x}, y=${base.y}`, inline: true },
      { name: "Durée", value: `${min} min`, inline: true },
      { name: "Fin", value: `<t:${unixTime(finishAt)}:R>` }
    );
    await interaction.editReply({embeds: [embed]});
  }
}

const checkBuild = async(interaction: ChatInputCommandInteraction) => {
  countMess("BASE");
  const {faction} = await getPlayerInFaction(interaction.user.id);

  const bases = await prisma.base.findMany({
    where: {
      factionId: faction.id
    },
    include: {
      type: true
    },
    orderBy: {
      finishAt: 'asc'
    },
    take: 25
  });

  const embed = gameEmbed(`Bases of ${faction.name}`, Colors.Blurple);

  if(bases.length === 0){
    embed.setDescription("No base actually. Use /base-build ");
  }else {
    embed.addFields(
      bases.map((b) => ({
        name: `${b.type.type} (${b.x}, ${b.y})`,
        value: b.status === "BUILD" ? `${STATUS_LABEL.BUILD}, end at <t:${unixTime(b.finishAt)}:R>` : STATUS_LABEL[b.status] ?? b.status,
      }))
    )
  }

  await interaction.editReply({embeds: [embed]});
}

const deleteBuild = async(interaction: ChatInputCommandInteraction) => {
  countMess("BASE");
  const guild = getGuild(interaction);
  const baseId = interaction.options.getString("base", true);

  const {faction} = await getPlayerInFaction(interaction.user.id);
  await requireStaff(interaction, faction);

  const base = await prisma.base.findFirst({where: {
    id: baseId,
    factionId: faction.id
  }});
  if(!base) throw new GameError("Base not found in this faction", "BASE_NOT_FOUND");

  await prisma.base.delete({where: {
    id: base.id
  }});
  const embed = gameEmbed("Destroyed base", Colors.Orange).addFields({
    name: "Position",
    value: `x=${base.x}, y=${base.y}`
  });
  await sendToChannel(guild, faction.discussChannelId, {embeds: [embed]});

  await interaction.editReply({content: `Base (${base.x}, ${base.y}) destroyed`});
}

const autocompleteTier = async(interaction: AutocompleteInteraction) => {
  const focused = interaction.options.getFocused().toLowerCase();
  const tiers = await prisma.baseType.findMany();
  await interaction.respond(tiers.filter((t) => t.type.toLocaleLowerCase().includes(focused)).slice(0,25).map((t) => ({name: `${t.type} min per distance unit`, value: t.id})));
}

const autocompleteBase = async(interaction: AutocompleteInteraction) => {
  const player = await prisma.player.findUnique({where: {
    userId: interaction.user.id
  }});
  if(!player?.factionId) return interaction.respond([]);

  const bases = await prisma.base.findMany({
    where: {
      factionId: player.factionId
    },
    include: {
      type: true
    },
    take: 25
  });
  await interaction.respond(bases.map((b) => ({
    name: `${b.type.type} (${b.x}, ${b.y}) - ${STATUS_LABEL[b.status] ?? b.status}`, 
    value: b.id
  })));
}

export default {checkBuild, build, deleteBuild, autocompleteTier, autocompleteBase}