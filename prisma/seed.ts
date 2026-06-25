import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@florasync.shop" },
    update: {},
    create: {
      name: "Shop Admin",
      email: "admin@florasync.shop",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log(`Seeded admin user: ${admin.email} / Admin123!`);

  const products = [
    {
      name: "Sakura Dream Bouquet",
      slug: "sakura-dream-bouquet",
      description:
        "Soft pink cherry blossoms and white ranunculus, wrapped in natural kraft paper. A gentle, romantic arrangement.",
      price: 1450.0,
      category: "Romance",
      stock: 18,
      imageUrl:
        "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Sunlit Garden Mix",
      slug: "sunlit-garden-mix",
      description:
        "Sunflowers, orange roses, and yellow chrysanthemums for a bright, cheerful gift.",
      price: 1180.0,
      category: "Everyday",
      stock: 24,
      imageUrl:
        "https://images.unsplash.com/photo-1487070183336-b863922373d4?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Ivory Elegance",
      slug: "ivory-elegance",
      description:
        "White roses, eucalyptus, and baby's breath in a minimalist arrangement — ideal for weddings.",
      price: 2200.0,
      category: "Wedding",
      stock: 10,
      imageUrl:
        "https://images.unsplash.com/photo-1465146633011-14f8e0781093?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Crimson Affection",
      slug: "crimson-affection",
      description:
        "A dozen deep red roses with seeded eucalyptus, finished in matte black wrap.",
      price: 1850.0,
      category: "Romance",
      stock: 15,
      imageUrl:
        "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Lavender Hush",
      slug: "lavender-hush",
      description:
        "Lavender stems, purple statice, and silver dollar eucalyptus for a calm, fragrant gift.",
      price: 990.0,
      category: "Everyday",
      stock: 30,
      imageUrl:
        "https://images.unsplash.com/photo-1499716434294-43c5e6427b50?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Tropical Bloom Basket",
      slug: "tropical-bloom-basket",
      description:
        "Birds of paradise, ginger flowers, and monstera leaves arranged in a woven basket.",
      price: 2600.0,
      category: "Premium",
      stock: 8,
      imageUrl:
        "https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=800&q=80",
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }
  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
