import { Channel } from "discord.js";
import { Faction } from "./Faction";

export interface Alliances{
  name: string;
  description: string;
  factions: Faction[];
  discussChannel: Channel;
  bankChannel: Channel;
}