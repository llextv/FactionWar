import { ChatInputCommandInteraction } from "discord.js";
import { prisma } from "../lib/prisma";


const deleteItem = async(interaction: ChatInputCommandInteraction) => {
  try{
    let user = interaction.user;
    let qt = interaction.options.getNumber("quantity");
    let itemId = interaction.options.getString("itemId");
    if(!qt || !itemId) throw new Error("Error options");

    const inventory = await prisma.playerItem.findUnique({
      where: {
        playerId_itemId: {
          playerId: user.id,
          itemId: itemId ?? "",
        },
      },
    });

    if (!inventory || inventory.quantity < qt) throw new Error("Qt error");

    const remaining = inventory.quantity - qt;

    const userInventory = remaining === 0 ? await prisma.playerItem.delete({
      where: {
        playerId_itemId: {
          playerId: user.id,
          itemId: itemId ?? "",
        },
      },
    }) : await prisma.playerItem.update({
      where: {
        playerId_itemId: {
          playerId: user.id,
          itemId: itemId ?? "",
        },
      },
      data: {
        quantity: {
          decrement: qt,
        },
      },
    });

    // HERE
  }catch(error){
    return await interaction.editReply({content: "Basic Error. Code: BASIC_ERROR"});
  }
}

export default {deleteItem}