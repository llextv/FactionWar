import { prisma } from "../src/lib/prisma";

async function main(){
  const configs = [
    {key: "GAME_ROLE", value: "000000000000000001"},
    {key: "ADMIN_ROLE", value: "000000000000000002"}
  ];

  for(const config of configs) {
    await prisma.config.upsert({
      where: {
        key: config.key
      },
      update: {
        value: config.value
      },
      create: config
    });
  }

  const players = [
    {userId: "1", name: "Player1", gold: 1500},
    {userId: "2", name: "Player2", gold: 2300},
    {userId: "3", name: "Player3", gold: 900},
    {userId: "4", name: "Player4", gold: 1800},
    {userId: "5", name: "Player5", gold: 10000}
  ];

  for(const player of players){
    await prisma.player.upsert({
      where: {
        userId: player.userId
      },
      update: {
        name: player.name,
        gold: player.gold
      },
      create: player
    });
  }

  const items = [
    {id: "item_wood", name: "Wood", img: null},
    {id: "item_stone", name: "Stone", img: null},
    {id: "item_iron", name: "Iron", img: null},
    {id: "item_gold", name: "Gold", img: null},
    {id: "item_food", name: "Food", img: null},
    {id: "item_crystal", name: "Crystal", img: null}
  ];

  for(const item of items){
    await prisma.item.upsert({
      where: {
        id: item.id
      },
      update: {
        name: item.name,
        img: item.img
      },
      create: item
    })
  };

  const baseTypes = [
    {
      id: "base_camp",
      type: "Camp",
      time: 60,
      goldCapacity: 1000,
      inventoryCapacity: 100
    },
    {
      id: "base_outpost",
      type: "OutPost",
      time: 180,
      goldCapacity: 5000,
      inventoryCapacity: 500
    }
  ];

  for(const type of baseTypes){
    await prisma.baseType.upsert({
      where: {
        id: type.id
      },
      update: type,
      create: type
    })
  };
}

main().then(() => prisma.$disconnect()).catch(async(error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
})