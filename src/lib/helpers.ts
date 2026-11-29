import { AutocompleteInteraction, ChatInputCommandInteraction, Colors, EmbedBuilder, Guild, GuildMember, GuildMemberManager, MessageCreateOptions, MessageFlags, PermissionFlagsBits } from "discord.js";
import { prisma } from "./prisma";
import { adminRole, gameRole } from "..";

export class GameError extends Error {
  constructor(message: string, public readonly code?: string){
    super(message);
    this.name = "GameError";
  }
}

export const FOOTEROFF = "~~ Official by governement ~~";

export const gameEmbed = (title: string, color: number = Colors.Gold, offi: boolean = true) => {
  if(offi) return new EmbedBuilder().setTitle(title).setColor(color).setFooter({text: FOOTEROFF});
  return new EmbedBuilder().setTitle(title).setColor(color);
}

export const runCommand = async (interaction: ChatInputCommandInteraction, handler: () => Promise<void>): Promise<void> => {
  try{
    if(!interaction.inGuild()){
      await interaction.reply({content: "Command is not available outside server", flags: MessageFlags.Ephemeral});
      return;
    }

    await interaction.deferReply();
    await handler();
    if(!interaction.replied) await interaction.editReply({content: "Command ended without code"});
  }catch(error){
    let message = "Unkown game error";
    if(error instanceof GameError){
      message = error.code ? `${error.message} (code: ${error.code})` : error.message;
    }else{
      console.error(error);
    }
    if(interaction.deferred || interaction.replied){
      await interaction.editReply({content: message, embeds: []});
    }else{
      await interaction.reply({content: message, flags: MessageFlags.Ephemeral});
    }
    return console.error(error);
  }
}

export const getGuild = (interaction: ChatInputCommandInteraction): Guild => {
  if(!interaction.guild){
    throw new GameError("Command is not usable without server", "NO_GUILD");
  }
  return interaction.guild;
}

export const fetchMember = async(interaction: ChatInputCommandInteraction): Promise<GuildMember> => {
  return getGuild(interaction).members.fetch(interaction.user.id);
}

export const getPlayer = async(userId: string) => {
  const player = await prisma.player.findUnique({where: {userId}, include: {faction: true}});
  if(!player){
    throw new GameError("Please enter in game: /enter-game", "PLAYER_NOT_FOUND");
  }
  return player;
}

export const getPlayerInFaction = async(userId: string) => {
  const player = await getPlayer(userId);
  if(!player.faction){
    throw new GameError("You dont have faction", "NO_PLAYER_FACTION");
  }
  return {player, faction: player.faction}
}

export const requireStaff = async(interaction: ChatInputCommandInteraction, faction: {officierRoleId: string; chiefRoleId: string}): Promise<GuildMember> => {
  const member = await fetchMember(interaction);
  const authorized = member.roles.cache.has(faction.officierRoleId) || member.roles.cache.has(faction.chiefRoleId);
  if(!authorized) throw new GameError("You need to be offier or chief of your faction", "NO_PERMISSION");

  return member;
}

export const requireAdmin = async(interaction: ChatInputCommandInteraction): Promise<GuildMember> => {
  const member = await fetchMember(interaction);
  const roleId = adminRole;
  const roleName = gameRole;

  const authorized = member.permissions.has(PermissionFlagsBits.Administrator) || !roleId || !roleName || member.roles.cache.has(roleId);

  if(!authorized) throw new GameError("You havent admin permission", "NO_ADMIN_PERMISSION");
  return member;
}

export const sendToChannel = async(guild: Guild, channelId: string, payload: MessageCreateOptions) => {
  const channel = await guild.channels.fetch(channelId).catch(() => null);
  if(channel && channel.isTextBased()){
    await channel.send(payload).catch(console.error);
  }
}

export const activeWarsOf = async (factionId: string) => {
  return await prisma.war.findMany({
    where: {
      endedAt: null,
      OR: [{attackerFactionId: factionId}, {defenderFactionId: factionId}],
    },
    include: {attackerFaction: true, defenderFaction: true}
  })
}

export const factionAutoComplete = async(interaction: AutocompleteInteraction) => {
  const focused = interaction.options.getFocused();
  const factions = await prisma.faction.findMany({
    where: {
      name: {
        contains: focused
      },
    },
    take: 25
  });
  await interaction.respond(factions.map((f) => ({name: f.name.slice(0,100), value: f.id})));
}

export const unixTime = (date: Date) => Math.floor(date.getTime() / 1000);