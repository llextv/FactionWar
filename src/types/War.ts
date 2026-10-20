import { Assault } from "./Assault";
import { Faction } from "./Faction";

export interface War{
  reason: string;
  factions: Faction[];
  by: Faction;
  assault: Assault[]
}