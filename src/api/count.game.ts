import { prisma } from "../lib/prisma";

const countMess = async (type: "BASE" | "WAR" | "FACTION" | "OTHER" | "ITEM") => {
  const day = new Date().getDay();
  await prisma.statsMessDay.upsert({
    where: {
      day_distribution: {
        day,
        distribution: type
      }
    },
    create: {
      distribution: type,
      day,
      stat: 1
    },
    update: {
      stat: {
        increment: 1
      }
    }
  });

  const hour = new Date().getHours();
  await prisma.statsMessHour.upsert({
    where: {
      hour
    },
    create: {
      hour,
      stat: 1
    },
    update: {
      stat: {
        increment: 1
      }
    }
  });
};

export default countMess;