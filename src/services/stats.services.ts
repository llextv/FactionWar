import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

const getIndex = async(req: Request, res: Response) => {
  try{
    let prismaRes = await prisma.statsMessHour.findMany({});

    return res.status(200).json({success: true, data: prismaRes});
  }catch(error){
    return res.status(500).json({success: false, error});
  }
}

const getStats = async (req: Request, res: Response) => {
  try{
    let prismaRes = await prisma.statsMessDay.findMany();

    return res.status(200).json({success: true, data: prismaRes})
  }catch(error){
    return res.status(500).json({success: false, error});
  }
}

const getStatus = async (req: Request, res: Response) => {
  try{
    let factions = await prisma.faction.findMany({
      include: {
        warsAsAttacker: true,
        warsAsDefender: true
      }
    });
    let war = await prisma.war.findMany({
      include: {
        attackerFaction: true,
        defenderFaction: true
      }
    });
    let assault = await prisma.assault.findMany({
      include: {
        player: true,
        war: true
      }
    });

    let items = await prisma.item.findMany();
    let base = await prisma.base.findMany({
      include: {
        type: true
      }
    });
    let basetype = await prisma.baseType.findMany();

    return res.status(200).json({success: true, data: {factions, war, assault, items, base, basetype}});
  }catch(error){
    return res.status(500).json({success: false, error});
  }
}

export default {getIndex, getStats, getStatus}