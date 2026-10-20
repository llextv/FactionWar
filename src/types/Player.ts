import { User } from "discord.js"
import { Item } from "./Item";
import { Faction } from "./Faction";

export interface Player {
  user: User;
  name: string;
  faction: Faction;
  gold: number;
  inventory: Item[];
}