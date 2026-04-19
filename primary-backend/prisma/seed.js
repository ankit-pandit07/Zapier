
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.availableTrigger.createMany({
    data: [
      {
        id: "webhook",
        name: "Webhook",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIzrKwM2E_d9YJ3g50q0u-A2b8rY7j7_6HqA&s",
      },
      {
        id: "gmail",
        name: "Gmail",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZgT19p8888_888888888888888888888888&s", // Placeholder
      }
    ],
    skipDuplicates: true,
  });

  await prisma.availableAction.createMany({
    data: [
      {
        id: "email",
        name: "Send Email",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZgT19p8888_888888888888888888888888&s", 
      },
      {
        id: "solana",
        name: "Send Solana",
        image: "https://upload.wikimedia.org/wikipedia/en/b/b9/Solana_logo.png",
      }
    ],
    skipDuplicates: true,
  });
  
  console.log("Seeding completed.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
