require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("./models/Category");
const Product = require("./models/Product");

const categoryData = [
  { name: "Drinks", description: "Cold drinks and refreshments" },
  { name: "Snacks", description: "Sweet and savory snacks" },
];

const productData = [
  {
    name: "Sparkling Water",
    description: "Refreshing sparkling water.",
    price: 1.5,
    stock: 12,
    slotCode: "A1",
    imageUrl:
      "https://images.unsplash.com/photo-1559839914-17aae19cec71?auto=format&fit=crop&w=800&q=80",
    categoryName: "Drinks",
  },
  {
    name: "Orange Juice",
    description: "A chilled orange juice drink.",
    price: 2.5,
    stock: 8,
    slotCode: "A2",
    imageUrl:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80",
    categoryName: "Drinks",
  },
  {
    name: "Potato Chips",
    description: "Crispy salted potato chips.",
    price: 2,
    stock: 10,
    slotCode: "B1",
    imageUrl:
      "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=800&q=80",
    categoryName: "Snacks",
  },
  {
    name: "Chocolate Bar",
    description: "A classic milk chocolate bar.",
    price: 1.75,
    stock: 7,
    slotCode: "B2",
    imageUrl: "https://placehold.co/600x400?text=Chocolate+Bar",
    categoryName: "Snacks",
  },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set in the server .env file");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const categoriesByName = new Map();

  for (const data of categoryData) {
    const category = await Category.findOneAndUpdate(
      { name: data.name },
      { $set: data },
      { upsert: true, new: true, runValidators: true },
    );
    categoriesByName.set(category.name, category._id);
  }

  for (const { categoryName, ...data } of productData) {
    const categoryId = categoriesByName.get(categoryName);
    if (!categoryId) {
      throw new Error(`Category "${categoryName}" was not seeded`);
    }

    await Product.findOneAndUpdate(
      { slotCode: data.slotCode },
      { $set: { ...data, category: categoryId } },
      { upsert: true, new: true, runValidators: true },
    );
  }

  console.log("Seed data added successfully.");
}

seed()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
