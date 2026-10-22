import { ChatInputCommandInteraction, Colors, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";

const createWar = async (interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    let reason = interaction.options.getString("reason");
    let factionId = interaction.options.getString("enemieId");

    if(!reason || !factionId) return await interaction.editReply({content: "Parameters not found. Code: PARAMETERS_NOT_FOUND"});

    const member = await interaction.guild?.members.fetch(user.id);

    let userFaction = await prisma.player.findUnique({
      where: {
        userId: user.id
      },
      include: {
        faction: true
      }
    });

    if(!userFaction || userFaction.faction) return await interaction.editReply({content: "You dont have permission. Code: PLAYER_NOT_FOUND"});

    if(member?.roles.cache.some(role => role.name === (userFaction.faction?.name + "-officier")) || member?.roles.cache.some(role => role.name === (userFaction.faction?.name + "-chief"))){
      let enemieFaction = await prisma.faction.findUnique({
        where: {
          id: factionId
        }
      });
      if(!enemieFaction || !userFaction.factionId) return await interaction.editReply({content: "Enemie Faction not found. Code: ENEMIE_FACTION_NOT_FOUND"});

      await prisma.war.create({
        data: {
          defenderFactionId: enemieFaction.id,
          attackerFactionId: userFaction.factionId,
          startedAt: new Date()
        }
      });

      if(!userFaction.faction || (userFaction.faction as any).name) return await interaction.editReply({content: "User Faction not found. Code: USER_FACTION_NOT_FOUND"});

      const embed = new EmbedBuilder().setTitle("New War !").setColor(Colors.Red).setFooter({text: '~~ Official by governement ~~'}).addFields([
        {name: "Attaquant", value: (userFaction.faction as any).name},
        {name: "Defender", value: enemieFaction.name},
        {name: "Reason", value: reason}
      ]);

      let warChannelAtt = await interaction.guild?.channels.fetch((userFaction.faction as any).warChannelId);
      let warChannelDef = await interaction.guild?.channels.fetch(enemieFaction.warChannelId);

      if (warChannelAtt?.isTextBased()) await warChannelAtt.send({embeds: [embed]});
      if (warChannelDef?.isTextBased()) await warChannelDef.send({embeds: [embed]});

      return await interaction.editReply({content: "You are in war now !"})
    }else{
      return await interaction.editReply({content: "You dont have permission. Code: PLAYER_NOT_PERMISSION"});
    }
  }catch(error){
    console.error(error);
    return await interaction.editReply({content: "Basic error. Code: ERROR"});
  }
}

const surrender = async(interaction: ChatInputCommandInteraction) => {
  try {
    let user = interaction.user;

    let userFaction = await prisma.player.findUnique({
      where: {
        userId: user.id
      },
      include: {
        faction: true
      }
    });

    if(!userFaction) return await interaction.editReply({content: "You dont have faction. Code: NO_FACTION_FOUND"});

    const member = await interaction.guild?.members.fetch(user.id);

    if(!member?.roles.cache.some(role => role.name === (userFaction.faction?.name + "-officier")) || !member?.roles.cache.some(role => role.name === (userFaction.faction?.name + "-chief"))) return await interaction.editReply({content: "Basic error. Code: ERROR"}); 
    let enemieFaction = interaction.options.getString("enemieFactionId");

    const war = await prisma.war.findFirst({
      where: {
        OR: [
          {
            attackerFactionId: (userFaction as any).factionId,
            defenderFactionId: (enemieFaction as any).factionId,
          },
          {
            attackerFactionId: (enemieFaction as any).factionId,
            defenderFactionId: (userFaction as any).factionId,
          },
        ],
      },
    });

    if(!war) return await interaction.editReply({content: "You war found. Code: NO_WAR_FOUND"});

  }catch(error){
    console.error(error);
  }
}