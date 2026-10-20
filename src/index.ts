import { Events } from "discord.js";
import { Command } from "./types/Command.js";
import deployCommands from "./deploy-commands.js";
import "./api/login.ed.js";
import client from "./client.js";

require("dotenv").config();

let commands = new Map<string, Command>();

client.once("ready", async () => {
  console.log("Connected bot !");
  let cmds = await deployCommands();

  cmds.forEach(command => {
    commands.set(command.data.name, command);
  });
});

client.on(Events.InteractionCreate, async(interaction) => {
  console.log("Interaction reçue :", interaction.type);
  if(!interaction.isChatInputCommand()) return;

  let cmd = commands.get(interaction.commandName);
  if(!cmd) return;
  cmd.execute(interaction);
});

client.login(process.env.DISCORD_TOKEN);