import { PrismaClient } from "@prisma/client";
import { GAMES } from "../src/lib/games";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create games
  for (const game of GAMES) {
    await prisma.game.upsert({
      where: { slug: game.slug },
      update: {},
      create: {
        id: game.id,
        name: game.name,
        slug: game.slug,
        description: game.description,
        minBet: game.minBet,
        maxBet: game.maxBet,
        isActive: true,
      },
    });
    console.log(`Created game: ${game.name}`);
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
