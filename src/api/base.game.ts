import { ChatInputCommandInteraction, Colors, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { BaseType, Player } from "../generated/prisma/client";

const build = async (interaction: ChatInputCommandInteraction) => {
  try{
    const distance = interaction.options.getNumber("distance");
    const factionTier = interaction.options.getString("tier");
    if(!distance) return await interaction.editReply({content: "Invalid Distance. Code: INVALID_DISTANCE"});
    if(!factionTier) return await interaction.editReply({content: "Invalid Tier. Code: INVALID_BASE_TIER"});

    let allTierBdd = await prisma.baseType.findMany();
    let tierId: string[] = [];
    let tier: BaseType | null = null;

    allTierBdd.forEach((v, i) => {
      tierId.push(v.id);
      if(v.id == factionTier) tier = v;
    });
    
    if(!tier) return await interaction.editReply({content: "Invalid Tier. Code: INVALID_BASE_TIER"});

    if(!(tierId.includes(factionTier))) return await interaction.editReply({content: "Invalid Tier. Code: INVALID_BASE_TIER"});

    const user = interaction.user;
    const factionBdd = await prisma.player.findUnique({
      where: {
        userId: user.id
      }
    });

    if(!factionBdd) return await interaction.editReply({content: "You dont have Faction. Code: NO_PLAYER_FACTION"});

    let userFactionId = factionBdd.factionId;
    if(!userFactionId) return await interaction.editReply({content: "You dont have Faction. Code: NO_PLAYER_FACTION"});

    const factionData = await prisma.faction.findUnique({
      where: {
        id: userFactionId
      }
    });

    const player = await prisma.player.findUnique({
      where: {
        userId: user.id
      }
    });
    if(!player) return await interaction.editReply({content: "Invalid Player. Code: INVALID_PLAYER"});

    if(!factionData) return await interaction.editReply({content: "You dont have Faction. Code: FACTION_NOT_FOUND"});

    const member = await interaction.guild?.members.fetch(user.id);
    if(!member) return await interaction.editReply({content: "Member not found. Code: MEMBER_NOT_FOUND"});

    if(member?.roles.cache.some(role => role.name === (factionData?.name + "-officier")) || member?.roles.cache.some(role => role.name === (factionData?.name + "-chief"))){
      const searchEmbed = new EmbedBuilder().setTitle("Recherche d'emplacement pour la base").setColor(Colors.Blurple).setFooter({text: '~~ Official by governement ~~'}).addFields(
        {name: "Type de base: ", value: (tier as any).type},
        {name: "Temp de recherche", value: `${(tier as any).time * distance}min`}
      );
      await prisma.base.create({
        data: {
          x: distance,
          y: distance,
          factionId: factionData.id,
          typeId: (tier as any).id,
          finishAt: String(new Date().getTime() + Number((tier as any).time * distance)),
          status: "WAITING_MATERIALS",
          startedByPlayerId: player.userId,
        }
      })
      interaction.editReply({embeds: [searchEmbed]});
    }else{
      return await interaction.editReply({content: "You dont have permission. Code: PLAYER_NOT_PERMISSION"});
    }
  }catch(error){
    console.error(error);
  }
};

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