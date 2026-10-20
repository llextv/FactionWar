import { Channel, Role, User } from "discord.js";
import { Alliances } from "./Aliances";


export interface Faction {
  name: string;
  memberRole: Role;
  officierRole: Role;
  chiefRole: Role;
  discussChannel: Channel;
  bankChannel: Channel;
  warChannel: Channel;
  createdBy: User;
  alliances?: Alliances;
}