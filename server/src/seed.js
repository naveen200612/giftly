import "dotenv/config";
import mongoose from "mongoose";
import Product from "./models/Product.js";

const products = [
  { name: "Cuddle Bear", description: "A super-soft teddy for warm hugs.", price: 599, category: "Soft Toys", image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=900", featured: true },
  { name: "Blush Flower Bouquet", description: "A pretty bouquet to brighten someone's day.", price: 899, category: "Flowers", image: "https://images.unsplash.com/photo-1494972308805-463bc619d34e?w=900", featured: true },
  { name: "Little Moments Mug", description: "A ceramic mug for everyday happy moments.", price: 349, category: "Mugs", image: "https://images.unsplash.com/photo-1514228742587-6b1558f9721a?w=900", featured: true },
  { name: "Glow Candle Set", description: "A calming scented candle gift set.", price: 499, category: "Home Decor", image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=900" },
  { name: "Pastel Gift Box", description: "A ready-to-gift box for someone special.", price: 749, category: "Gift Hampers", image: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=900" },
  { name: "Heart Keychain", description: "A small keepsake with a big meaning.", price: 199, category: "Accessories", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=900" },
  { name: "Memory Photo Frame", description: "Keep a favourite memory close.", price: 429, category: "Home Decor", image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900" },
  { name: "Sweet Treat Hamper", description: "A cheerful assortment for sweet moments.", price: 999, category: "Gift Hampers", image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=900" }
];

await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/giftly");
await Product.deleteMany({});
await Product.insertMany(products);
console.log(`Seeded ${products.length} Giftly products.`);
await mongoose.disconnect();
