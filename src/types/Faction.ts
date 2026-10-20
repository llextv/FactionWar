import { Channel, Message, Role, User } from "discord.js";


export interface Faction {
  name: string;
  memberRole: Role;
  officierRole: Role;
  chiefRole: Role;
  discussChannel: Channel;
  bankChannel: Channel;
  bankMessage: Message;
  warChannel: Channel;
  warMessage: Message;
  createdBy: User;
}