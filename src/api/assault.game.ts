import { ChatInputCommandInteraction, EmbedBuilder } from "discord.js";
import { prisma } from "../lib/prisma";
import { getGuild } from "../lib/helpers";


const makeAssault = async(interaction: ChatInputCommandInteraction) => {
  const guild = getGuild();
}

const makeAssault1 = async (interaction: ChatInputCommandInteraction) => {
  try{
    let warId = interaction.options.getString("warId");
    if(!warId) return await interaction.editReply({content: "Parameters not found. Code: PARAMETERS_NOT_FOUND"});

    // get faction
    let factions = await prisma.war.findUnique({
      where: {
        id: warId
      }
    });
    // send msg
    let factionWarMsg1 = await prisma.faction.findUnique({
      where: {
        id: factions?.attackerFactionId
      }
    });

    let factionWarMsg2 = await prisma.faction.findUnique({
      where: {
        id: factions?.defenderFactionId
      }
    });

    // ask items to fight

    let embed = new EmbedBuilder().setTitle("New assault").

    let channel1 = await interaction.guild?.channels.fetch(String(factionWarMsg1?.warChannelId));
    let channel2 = await interaction.guild?.channels.fetch(String(factionWarMsg2?.warChannelId));

    if (channel1?.isTextBased()) await channel1.send({embeds: [embed]});
    if (channel2?.isTextBased()) await channel2.send({embeds: [embed]});

    // wait 10 min

    // calculate winner
  }catch(error){
    console.error(error);
  }
}

export default {makeAssault};