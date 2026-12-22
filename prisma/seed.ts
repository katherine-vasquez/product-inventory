// Sample products. They are added only if the table is empty.
import "dotenv/config";
import { getPrisma } from "../lib/prisma";

const prisma = getPrisma();

async function main() {
  if ((await prisma.product.count()) > 0) {
    console.log("The database already has products.");
    return;
  }
  await prisma.product.createMany({
    data: [
      { name: "Desk lamp", category: "Lighting", price: 34.5, stock: 18 },
      { name: "Notebook, A5", category: "Stationery", price: 6.25, stock: 120 },
      { name: "Office chair", category: "Furniture", price: 189, stock: 4 },
      { name: "USB-C cable", category: "Electronics", price: 12.99, stock: 0 },
      { name: "Wireless mouse", category: "Electronics", price: 24.9, stock: 32 },
    ],
  });
  console.log("Sample products added.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
