import { AutocompleteFocusedOption, AutocompleteInteraction, ChatInputCommandInteraction, Colors } from "discord.js";
import { prisma } from "../lib/prisma";
import { Prisma } from "../generated/prisma/client";
import { gameEmbed, GameError, getPlayer } from "../lib/helpers";
import countMess from "./count.game";

type Tx = Prisma.TransactionClient;

const removeFromInventory = async(tx: Tx, playerId: string, itemId: string, qt: number) => {
  countMess("ITEM");
  const result = await tx.playerItem.updateMany({
    where: {
      playerId,
      itemId,
      quantity: {
        gte: qt
      }
    },
    data: {
      quantity: {
        decrement: qt
      }
    }
  });
  if(result.count === 0){
    throw new GameError("Invalid quantity", "NO_ENOUGH_ITEMS");
  }
  await tx.playerItem.deleteMany({where: {
    playerId,
    itemId,
    quantity: {
      lte: 0
    }
  }});
}

const getItem = async(itemId: string) => {
  countMess("ITEM");
  const item = await prisma.item.findUnique({
    where: {
      id: itemId
    }
  });
  if(!item) throw new GameError("Item not found", "ITEM_NOT_FOUND");
  return item;
}

const deleteItem = async(interaction: ChatInputCommandInteraction) => { 
  countMess("ITEM");
  const qt = interaction.options.getInteger("quantity", true);
  const itemId = interaction.options.getString("item", true);

  await getPlayer(interaction.user.id);
  const item = await getItem(itemId);

  await prisma.$transaction((tx) => removeFromInventory(tx, interaction.user.id, item.id, qt));
  await interaction.editReply({
    content: `${qt} x **${item.name} deleted**`
  });
}

const giveItem = async(interaction: ChatInputCommandInteraction) => {
  countMess("ITEM");
  const qt = interaction.options.getInteger("quantity", true);
  const itemId = interaction.options.getString("item", true);
  const target = interaction.options.getUser("user", true);

  if(target.id === interaction.user.id) throw new GameError("You cannot give item to you", "INVALID_TARGET");
  if(target.bot) throw new GameError("You cannot give item to a bot", "INVALID_TARGET");

  await getPlayer(interaction.user.id);
  const receiver = await prisma.player.findUnique({
    where: {
      userId: target.id
    }
  });
  if(!receiver) throw new GameError("Receiver not in the game", "RECEIVER_NOT_FOUND");

  const item = await getItem(itemId);

  await prisma.$transaction(async (tx) => {
    await removeFromInventory(tx, interaction.user.id, item.id, qt);
    await tx.playerItem.upsert({
      where: {
        playerId_itemId: {
          playerId: target.id,
          itemId: item.id
        }
      },
      create: {
        playerId: target.id,
        itemId: item.id,
        quantity: qt
      },
      update: {
        quantity: {
          increment: qt
        }
      }
    });
  });
  await interaction.editReply({
    content: `You have gift ${qt} x **${item.name}** to ${target}`
  });
}

const inventory = async(interaction: ChatInputCommandInteraction) => {
  countMess("ITEM");
  await getPlayer(interaction.user.id);

  const items = await prisma.playerItem.findMany({
    where: {
      playerId: interaction.user.id
    },
    include: {
      item: true
    },
    orderBy: {
      item: {
        name: "asc"
      }
    }
  });

  const description = items.length === 0 ? "Your inventory is empty" : items.map((i) => `**${i.item.name}** x ${i.quantity}`).join("\n").slice(0,4000);
  await interaction.editReply({embeds: [gameEmbed("Inventory", Colors.Gold).setDescription(description)]});
}

const autocompleteInventory = async(interaction: AutocompleteInteraction) => {
  const focused = interaction.options.getFocused();
  const items = await prisma.playerItem.findMany(
    {
      where: {
        playerId: interaction.user.id,
        item: {
          name: {
            contains: focused
          }
        }
      },
      include: {
        item: true
      },
      take: 25
    }
  );
  await interaction.respond(
    items.map((i) => ({name: `${i.item.name} (x${i.quantity})`.slice(0,100), value: i.itemId}))
  );
}

export default {deleteItem, giveItem, inventory, autocompleteInventory}