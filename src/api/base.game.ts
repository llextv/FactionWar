import { Base, ChatInputCommandInteraction, Colors, discordSort, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { BaseType, Player } from "../generated/prisma/client";
import { gameEmbed, GameError, getPlayerInFaction, requireStaff, unixTime } from "../lib/helpers";

const build = async(interaction: ChatInputCommandInteraction) => {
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
  try{
    const user = interaction.user;

    const faction = await prisma.player.findUnique({
      where: {
        userId: user.id
      }
    });

    if(!faction) return await interaction.editReply({content: "Invalid Faction. Code: INVALID_FACTION"});

    const base = await prisma.base.findMany({
      where: {
        factionId: faction.userId
      }
    });

    let field: {name: string, value: string}[] = [];

    base.forEach((v, i) => {
      let time = Number(v.finishAt) - new Date().getTime();
      if(time <= 0) field.push({name: `Base x=${v.x} et y=${v.y} temp restant: `, value: `${time}ms`});
    });

    let searchEmbed;

    if(field.length <= 0){
      searchEmbed = new EmbedBuilder().setTitle("Recherche d'emplacement pour la base").setColor(Colors.Blurple).setFooter({text: '~~ Official by governement ~~'}).addFields(
        {name: "Aucune base en construction", value: "0"}
      );
    }else{
      searchEmbed = new EmbedBuilder().setTitle("Recherche d'emplacement pour la base").setColor(Colors.Blurple).setFooter({text: '~~ Official by governement ~~'}).addFields(
        field
      );
    };

    await interaction.editReply({embeds: [searchEmbed]})
  }catch(error){
    console.error(error);
  }
}

const deleteBuild = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    
    let baseId = interaction.options.getString("baseId");
    if(!baseId) return await interaction.editReply({content: "BaseId not found. Code: BASEID_NOT_FOUND"});

    let userFaction = await prisma.player.findUnique({
      where: {
        userId: user.id
      },
      include: {
        faction: true
      }
    });
    if(!userFaction) return await interaction.editReply({content: "User havent faction. Code: USER_NOT_HAVE_FACTION"});

    const member = await interaction.guild?.members.fetch(user.id);
    if(!member) return await interaction.editReply({content: "Member not found. Code: MEMBER_NOT_FOUND"});

    if(member?.roles.cache.some(role => role.name === (userFaction.faction?.name + "-officier")) || member?.roles.cache.some(role => role.name === (userFaction.faction?.name + "-chief"))){
      await prisma.base.delete({
        where: {
          id: baseId
        }
      });

      let factionDiscussChannel = await interaction.guild?.channels.fetch(String(userFaction.faction?.discussChannelId));
      if(!factionDiscussChannel) return await interaction.editReply({content: "Faction discuss channel not found Code: DISCUSS_CHANNEL_NOT_FOUND"});

      let embed = new EmbedBuilder().setTitle("Base destroyed").setFooter({text: '~~ Official by governement ~~'}).addFields([{
        name: "Base Id destroyed",
        value: baseId
      }])

      if(factionDiscussChannel.isTextBased()) factionDiscussChannel.send({embeds: [embed]});
      return;
    }else{
      return await interaction.editReply({content: "You dont have permission. Code: PLAYER_NOT_PERMISSION"});
    }
  }catch(error){
    console.error(error);
  }
}

export default {checkBuild, build, deleteBuild}