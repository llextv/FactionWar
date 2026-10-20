import { Base } from "discord.js";
import { Faction } from "./Faction";


export interface Assault{
  date: Date;
  by: Faction;
  isFinished: boolean;
  winner?: Faction;
  destroyedBase?: Base[]
}