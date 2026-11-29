import { REST, Routes } from "discord.js";
import "dotenv/config";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Command } from "./types/Command";

export const loadCommands = async(): Promise<Command[]> => {
  const commandsPath = path.join(__dirname, "commands");
  const files = (await readdir(commandsPath)).filter((f) => /\.(ts|js)$/.test(f) && !f.endsWith(".d.ts"));

  const commands: Command[] = [];
  for(const file of files){
    const module = await import(pathToFileURL(path.join(commandsPath, file)).href);
    const command = (module.default?.default ?? module.default) as Command | undefined;
    if(!command?.data || typeof command.execute !== "function"){
      console.warn(`Invalid command: ${file}`);
      continue;
    }
    console.log("Loaded command: " + command.data.name);
    commands.push(command);
  }
  return commands;
}

export const registerCommands = async (commands: Command[]) => {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  if(!token || !clientId) throw new Error("Invalid config");

  const rest = new REST({version: "10"}).setToken(token);
  const route = process.env.GUILD_ID ? Routes.applicationGuildCommands(clientId, process.env.GUILD_ID) : Routes.applicationCommands(clientId);

  const body = commands.map((command) => command.data.toJSON());
  await rest.put(route, {body});
  return;
}

const deployCommands = async () => {
  const commands = await loadCommands();
  await registerCommands(commands);
}

export default deployCommands;