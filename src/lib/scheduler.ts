import { Client, Colors } from "discord.js";
import { gameEmbed, GameError } from "./helpers";
import { prisma } from "./prisma";


const TICK_MES = 30_000;

const finishBuilds = async(client: Client) => {
  try{
    const actual = await prisma.base.findMany({
      where: {
        status: "BUILD", 
        finishAt: { lte: new Date() }
      },
      include: {
        faction: true,
        type: true
      }
    });

    for (const base of actual){
      const res = await prisma.base.updateMany({
        where: {
          id: base.id,
          status: "BUILD"
        },
        data: {
          status: "ACTIVE"
        }
      });

      if(res.count === 0) continue;

      const channel = await client.channels.fetch(base.faction.discussChannelId).catch(() => null);
      if(channel && channel.isTextBased() && "send" in channel){
        await channel.send({embeds: [gameEmbed("Base finished !", Colors.Green).addFields(
          {name: "Type", value: base.type.type, inline: true}, 
          {name: "Position", value: `x=${base.x}, y=${base.y}`, inline: true}
        )]}).catch(console.error);
      } 
    }
  }catch(error){
    console.error(error);
    throw new GameError("Finish build error");
  }
}

export const startSheduler = (client: Client) => {
  let running= false;
  setInterval(async() => {
    if(running) return;
    running = true;
    try{
      await finishBuilds(client);
    }catch(error){
      console.error("Scheduler error" + error);
    }finally{
      running = false;
    }
  }, TICK_MES);
  console.log("Scheduler on");
}

