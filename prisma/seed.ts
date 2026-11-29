import { prisma } from "../src/lib/prisma";

async function main(){
  const bases = [
    {type: "BaseType 1", time: 2, goldCapacity: 500, inventoryCapacity: 50},
    {type: "BaseType 2", time: 5, goldCapacity: 2000, inventoryCapacity: 200},
  ];
  for(const bt of bases){
    await prisma.baseType.upsert({
      where: {
        type: bt.type
      },
      update: bt,
      create: bt
    });
  }

  const items = [
    {id: "item-wood", name: "Wood"},
    {id: "item-stone", name: "Stone"},
    {id: "item-sword", name: "Sword"}
  ];
  for(const item of items){
    await prisma.item.upsert({
      where: {
        id: item.id
      },
      update: {
        name: item.name
      },
      create: {
        name: item.name,
        id: item.id
      }
    })
  };
  await prisma.config.upsert({
    where: {
      key: "GAME_ROLE"
    },
    update: {
      value: ""
    },
    create: {
      value: "",
      key: "GAME_ROLE"
    }
  });
  console.info("Seed ok !");
}

main().then(() => prisma.$disconnect()).catch(async(error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
})