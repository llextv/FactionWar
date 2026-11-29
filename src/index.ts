import "dotenv/config"
import { Command } from "./types/Command";
import { Events, MessageFlags } from "discord.js";
import client from "./client";
import { loadCommands, registerCommands } from "./deploy-commands";
import { startSheduler } from "./lib/scheduler";


const commands = new Map<string, Command>();

process.on("unhandledRejection", (reason) => console.error(reason));

client.once(Events.ClientReady, async() => {
  console.log("Bot connected");
  try{
    await registerCommands([...commands.values()]);
    console.log(`${commands.size} commands deployed`);
  }catch(error){
    console.error("Failed deployement commands: " + error);
  }
  startSheduler(client);
});

client.on(Events.InteractionCreate, async(interaction) => {
  try{
    if(interaction.isAutocomplete()){
      const cmd = commands.get(interaction.commandName);
      if(cmd?.autocomplete) await cmd.autocomplete(interaction);
      return;
    }

    if(!interaction.isChatInputCommand()) return;

    const cmd = commands.get(interaction.commandName);
    if(!cmd){
      await interaction.reply({content: "Unkown command", flags: MessageFlags.Ephemeral});
      return;
    }
    await cmd.execute(interaction);
  }catch(error){
    console.error(error);
    if(interaction.isAutocomplete()) await interaction.respond([]).catch(()=> null);
  }
});

async function main(){
  for(const command of await loadCommands()){
    commands.set(command.data.name, command);
  }
  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((error) => {
  console.error("Error when start: " + error);
  process.exit(1);
});