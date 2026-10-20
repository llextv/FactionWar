import { REST, Routes } from "discord.js";
import "dotenv/config";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Command } from "./types/Command";

async function deployCommands(): Promise<Command[]>{
  const commands: Command[] = [];
  let commandsPath;
  
  if(process.env.NODE_ENV ==  "dev"){
    commandsPath = path.join(process.cwd(), "src", "commands");
  }else{
    commandsPath = path.join(process.cwd(), "dist", "commands");
  }
  
  const files = await readdir(commandsPath);
  
  for (const file of files) {
    if(process.env.NODE_ENV == "dev"){
      if (!file.endsWith(".ts")) continue;
    }else{
      if (!file.endsWith(".js")) continue;
    }
  
    const fileUrl = pathToFileURL(path.join(commandsPath, file));
    const module = await import(fileUrl.href);
  
    const command = module.default as Command;
    console.log("Command loaded: " + command.data.name)
    commands.push(command);
  }
  
  const rest = new REST({ version: "10" }).setToken(
    process.env.DISCORD_TOKEN!
  );
  
  await rest.put(
    Routes.applicationCommands(process.env.CLIENT_ID!),
    {
      body: commands.map(command => command.data.toJSON())
    }
  );
  return commands;
}

export default deployCommands