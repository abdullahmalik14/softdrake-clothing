/* Sample winter catalogue. Run: npm run db:seed (safe to re-run: it upserts by slug). */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const categories = [
  { name: "Jackets", slug: "jackets", description: "Puffers, bombers and shells for real cold.", sortOrder: 1 },
  { name: "Uppers", slug: "uppers", description: "Hoodies and zip-ups — the everyday winter layer.", sortOrder: 2 },
  { name: "Sweatshirts", slug: "sweatshirts", description: "Heavyweight crewnecks in brushed fleece.", sortOrder: 3 },
  { name: "Knitwear", slug: "knitwear", description: "Soft knits for layering.", sortOrder: 4 },
  { name: "T-Shirts", slug: "t-shirts", description: "Premium cotton tees to wear under everything.", sortOrder: 5 },
  { name: "Trousers", slug: "trousers", description: "Joggers, cargos and fleece-lined trousers.", sortOrder: 6 },
];

type Seed = {
  name: string;
  slug: string;
  category: string;
  garment: string;
  price: number;
  compareAtPrice?: number;
  featured?: boolean;
  description: string;
  details: string[];
  colors: [string, string][];
  sizes?: string[];
};

const products: Seed[] = [
  { name: "Arctic Quilted Puffer", slug: "arctic-quilted-puffer", category: "jackets", garment: "puffer", price: 12990, compareAtPrice: 15990, featured: true,
    description: "A warm quilted puffer with a high collar and water-repellent shell. Light to wear, warm on the coldest nights.",
    details: ["Water-repellent nylon shell", "Synthetic down fill", "Two zip hand pockets", "Dry clean recommended"],
    colors: [["Forest", "#26352b"], ["Black", "#151515"], ["Sand", "#c7b79a"]] },
  { name: "Midnight Bomber Jacket", slug: "midnight-bomber-jacket", category: "jackets", garment: "jacket", price: 9990, featured: true,
    description: "Clean bomber silhouette with ribbed cuffs and hem. Quilted lining keeps the chill out.",
    details: ["Twill outer", "Quilted lining", "Ribbed collar, cuffs and hem", "Machine wash cold"],
    colors: [["Navy", "#1d2536"], ["Olive", "#4b5236"]] },
  { name: "Storm Shell Parka", slug: "storm-shell-parka", category: "jackets", garment: "jacket", price: 14490, featured: true,
    description: "Longer-cut parka with a storm flap and deep pockets — made for windy commutes.",
    details: ["Wind-resistant shell", "Fleece-lined body", "Storm flap over zip", "Dry clean recommended"],
    colors: [["Charcoal", "#33363a"], ["Camel", "#a47a4c"]] },
  { name: "Heavyweight Pullover Hoodie", slug: "heavyweight-pullover-hoodie", category: "uppers", garment: "hoodie", price: 5990, featured: true,
    description: "Our signature 400 GSM hoodie. Dropped shoulders, double-layer hood and a roomy kangaroo pocket.",
    details: ["400 GSM brushed fleece", "Double-layer hood", "Relaxed fit", "Machine wash cold, inside out"],
    colors: [["Mocha", "#6b5443"], ["Black", "#181818"], ["Heather Grey", "#9b9a96"], ["Cream", "#e7dfcd"]] },
  { name: "Essential Zip Hoodie", slug: "essential-zip-hoodie", category: "uppers", garment: "jacket", price: 6490,
    description: "Full-zip fleece hoodie — the easiest layer in your wardrobe.",
    details: ["320 GSM fleece", "Metal zip", "Split kangaroo pocket", "Machine wash cold"],
    colors: [["Black", "#181818"], ["Bottle Green", "#23402f"]] },
  { name: "Brass Logo Hoodie", slug: "brass-logo-hoodie", category: "uppers", garment: "hoodie", price: 6290, compareAtPrice: 6990, featured: true,
    description: "Heavy fleece hoodie with a tonal embroidered chest logo.",
    details: ["380 GSM fleece", "Tonal embroidery", "Ribbed cuffs", "Machine wash cold"],
    colors: [["Tan", "#b08d57"], ["Ink", "#1b1f2a"]] },
  { name: "Classic Crew Sweatshirt", slug: "classic-crew-sweatshirt", category: "sweatshirts", garment: "sweatshirt", price: 4990, featured: true,
    description: "A clean crewneck in soft brushed fleece. Wear it alone or layered under a jacket.",
    details: ["350 GSM brushed fleece", "Ribbed neck, cuffs and hem", "Regular fit", "Machine wash cold"],
    colors: [["Oatmeal", "#d9cdb6"], ["Slate", "#5b6169"], ["Black", "#181818"]] },
  { name: "Varsity Crew Sweatshirt", slug: "varsity-crew-sweatshirt", category: "sweatshirts", garment: "sweatshirt", price: 5290,
    description: "Boxy varsity crewneck with a vintage wash.",
    details: ["Garment-dyed fleece", "Boxy fit", "Machine wash cold"],
    colors: [["Burgundy", "#5a1f2a"], ["Navy", "#1d2536"]] },
  { name: "Cable Knit Sweater", slug: "cable-knit-sweater", category: "knitwear", garment: "knit", price: 7490, featured: true,
    description: "Chunky cable knit with a soft hand-feel. Timeless and very warm.",
    details: ["Acrylic–wool blend", "Chunky cable pattern", "Hand wash cold, dry flat"],
    colors: [["Ivory", "#ece4d2"], ["Rust", "#9a4f2c"]] },
  { name: "Ribbed Mock-Neck Knit", slug: "ribbed-mock-neck-knit", category: "knitwear", garment: "knit", price: 6290,
    description: "Slim ribbed mock-neck, perfect under a coat.",
    details: ["Fine rib knit", "Mock neck", "Hand wash cold"],
    colors: [["Charcoal", "#33363a"], ["Camel", "#a47a4c"]] },
  { name: "Supima Heavy Tee", slug: "supima-heavy-tee", category: "t-shirts", garment: "tshirt", price: 2490, featured: true,
    description: "Heavyweight cotton tee with a structured drape. The base layer for winter.",
    details: ["240 GSM combed cotton", "Boxy fit", "Pre-shrunk", "Machine wash cold"],
    colors: [["White", "#f2efe8"], ["Black", "#181818"], ["Stone", "#b9ae98"]] },
  { name: "Long Sleeve Waffle Tee", slug: "long-sleeve-waffle-tee", category: "t-shirts", garment: "sweatshirt", price: 2990,
    description: "Warm waffle-knit long sleeve for layering.",
    details: ["Waffle-knit cotton", "Slim fit", "Machine wash cold"],
    colors: [["Ecru", "#e3dac6"], ["Olive", "#4b5236"]] },
  { name: "Fleece-Lined Jogger", slug: "fleece-lined-jogger", category: "trousers", garment: "trousers", price: 4490, featured: true,
    description: "Tapered jogger with a soft fleece lining and zip pockets.",
    details: ["Brushed fleece lining", "Elastic waist with drawcord", "Zip side pockets", "Machine wash cold"],
    colors: [["Black", "#181818"], ["Grey Marl", "#8d8c88"]] },
  { name: "Utility Cargo Trouser", slug: "utility-cargo-trouser", category: "trousers", garment: "trousers", price: 5490,
    description: "Relaxed cargo trouser in durable twill with six pockets.",
    details: ["Cotton twill", "Six pockets", "Adjustable hem", "Machine wash cold"],
    colors: [["Khaki", "#8a7d5c"], ["Black", "#181818"]] },
  { name: "Wool-Blend Pleated Trouser", slug: "wool-blend-pleated-trouser", category: "trousers", garment: "trousers", price: 6990,
    description: "Smart pleated trouser in a warm wool blend.",
    details: ["Wool–poly blend", "Front pleats", "Dry clean recommended"],
    colors: [["Charcoal", "#33363a"], ["Brown", "#5a4636"]] },
];

const SIZES = ["S", "M", "L", "XL", "XXL"];

async function main() {
  const catIds: Record<string, string> = {};
  for (const c of categories) {
    const row = await db.category.upsert({ where: { slug: c.slug }, create: c, update: c });
    catIds[c.slug] = row.id;
  }
  let i = 0;
  for (const p of products) {
    const data = {
      name: p.name,
      description: p.description,
      details: p.details,
      price: p.price,
      compareAtPrice: p.compareAtPrice ?? null,
      garment: p.garment,
      color: p.colors[0][1],
      featured: Boolean(p.featured),
      active: true,
      categoryId: catIds[p.category],
    };
    const product = await db.product.upsert({ where: { slug: p.slug }, create: { ...data, slug: p.slug }, update: data });
    for (const [colorName, colorHex] of p.colors) {
      for (const size of p.sizes ?? SIZES) {
        i++;
        const stock = [12, 8, 15, 4, 0, 20, 6, 10][i % 8];
        await db.variant.upsert({
          where: { productId_size_colorName: { productId: product.id, size, colorName } },
          create: { productId: product.id, size, colorName, colorHex, stock },
          update: { colorHex },
        });
      }
    }
  }
  console.log(`Seeded ${categories.length} categories and ${products.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
