/* Sample winter catalogue. Run: npm run db:seed (safe to re-run: it upserts by slug).
 * Photos: free-licence images from Unsplash (unsplash.com/license) and Pexels (pexels.com/license),
 * loaded from their CDNs. Replace them with your own product photos in Admin → Products. */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;
const P = (id: string) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;

const categories = [
  { name: "Jackets", slug: "jackets", description: "Puffers, bombers and coats for real cold.", sortOrder: 1, image: P("7026421") },
  { name: "Uppers", slug: "uppers", description: "Hoodies and zip-ups — the everyday winter layer.", sortOrder: 2, image: P("6311480") },
  { name: "Sweatshirts", slug: "sweatshirts", description: "Heavyweight crewnecks in brushed fleece.", sortOrder: 3, image: U("1516826957135-700dedea698c") },
  { name: "Knitwear", slug: "knitwear", description: "Soft knits made for layering.", sortOrder: 4, image: P("11004121") },
  { name: "T-Shirts", slug: "t-shirts", description: "Premium cotton tees to wear under everything.", sortOrder: 5, image: P("8498700") },
  { name: "Trousers", slug: "trousers", description: "Joggers, cargos and denim.", sortOrder: 6, image: P("15883360") },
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
  images: string[];
};

const products: Seed[] = [
  { name: "Arctic Quilted Puffer", slug: "arctic-quilted-puffer", category: "jackets", garment: "puffer", price: 12990, compareAtPrice: 15990, featured: true,
    description: "A warm quilted puffer with a high collar and water-repellent shell. Light to wear, warm on the coldest nights.",
    details: ["Water-repellent nylon shell", "Synthetic down fill", "Two zip hand pockets", "Dry clean recommended"],
    colors: [["Snow", "#e7e5df"], ["Sand", "#c7b79a"], ["Black", "#151515"]],
    images: [U("1706765779494-2705542ebe74"), P("7026417")] },
  { name: "Rust Bomber Jacket", slug: "midnight-bomber-jacket", category: "jackets", garment: "jacket", price: 9990, featured: true,
    description: "Clean bomber silhouette with ribbed cuffs and hem. Quilted lining keeps the chill out.",
    details: ["Twill outer", "Quilted lining", "Ribbed collar, cuffs and hem", "Machine wash cold"],
    colors: [["Rust", "#a5583a"], ["Olive", "#4b5236"]],
    images: [U("1591047139829-d91aecb6caea"), U("1617114919297-3c8ddb01f599")] },
  { name: "Camel Wrap Overcoat", slug: "camel-wrap-overcoat", category: "jackets", garment: "jacket", price: 14490, featured: true,
    description: "A long, softly tailored overcoat in a warm wool blend. Belted waist, deep pockets.",
    details: ["Wool–poly blend", "Fully lined", "Removable belt", "Dry clean only"],
    colors: [["Camel", "#a47a4c"], ["Charcoal", "#33363a"]],
    images: [U("1539533018447-63fcce2678e3"), U("1608063615781-e2ef8c73d114")] },
  { name: "Heavyweight Pullover Hoodie", slug: "heavyweight-pullover-hoodie", category: "uppers", garment: "hoodie", price: 5990, featured: true,
    description: "Our signature 400 GSM hoodie. Dropped shoulders, double-layer hood and a roomy kangaroo pocket.",
    details: ["400 GSM brushed fleece", "Double-layer hood", "Relaxed fit", "Machine wash cold, inside out"],
    colors: [["Sand", "#d8c8ad"], ["Black", "#181818"], ["Heather Grey", "#9b9a96"]],
    images: [P("6311480"), P("6311507")] },
  { name: "Essential Zip Hoodie", slug: "essential-zip-hoodie", category: "uppers", garment: "hoodie", price: 6490,
    description: "Full-zip fleece hoodie — the easiest layer in your wardrobe.",
    details: ["320 GSM fleece", "Metal zip", "Split kangaroo pocket", "Machine wash cold"],
    colors: [["Heather Grey", "#9b9a96"], ["Black", "#181818"]],
    images: [U("1556821840-3a63f95609a7"), U("1548126032-079a0fb0099d")] },
  { name: "Oversized Fleece Hoodie", slug: "brass-logo-hoodie", category: "uppers", garment: "hoodie", price: 6290, compareAtPrice: 6990, featured: true,
    description: "Extra-roomy fleece hoodie in soft oat. Made for slow winter mornings.",
    details: ["380 GSM fleece", "Oversized fit", "Ribbed cuffs", "Machine wash cold"],
    colors: [["Oat", "#e3d6c2"], ["Cocoa", "#6b5443"]],
    images: [P("7480089"), P("16982844")] },
  { name: "Classic Crew Sweatshirt", slug: "classic-crew-sweatshirt", category: "sweatshirts", garment: "sweatshirt", price: 4990, featured: true,
    description: "A clean crewneck in soft brushed fleece. Wear it alone or layered under a jacket.",
    details: ["350 GSM brushed fleece", "Ribbed neck, cuffs and hem", "Regular fit", "Machine wash cold"],
    colors: [["Chalk", "#efede8"], ["Slate", "#5b6169"], ["Black", "#181818"]],
    images: [U("1620799140408-edc6dcb6d633"), P("6626906")] },
  { name: "Boxy Crew Sweatshirt", slug: "varsity-crew-sweatshirt", category: "sweatshirts", garment: "sweatshirt", price: 5290,
    description: "Boxy, heavyweight crewneck with a washed finish.",
    details: ["Garment-dyed fleece", "Boxy fit", "Machine wash cold"],
    colors: [["Black", "#181818"], ["Navy", "#1d2536"]],
    images: [U("1614975059251-992f11792b9f"), U("1516826957135-700dedea698c")] },
  { name: "Cable Knit Sweater", slug: "cable-knit-sweater", category: "knitwear", garment: "knit", price: 7490, featured: true,
    description: "Chunky cable knit with a soft hand-feel. Timeless and very warm.",
    details: ["Acrylic–wool blend", "Chunky cable pattern", "Hand wash cold, dry flat"],
    colors: [["Ivory", "#ece4d2"], ["Rust", "#9a4f2c"]],
    images: [P("14642651"), U("1578587018452-892bacefd3f2")] },
  { name: "Ribbed Turtleneck Knit", slug: "ribbed-mock-neck-knit", category: "knitwear", garment: "knit", price: 6290,
    description: "Fine ribbed turtleneck — slim, warm and perfect under a coat.",
    details: ["Fine rib knit", "Turtleneck", "Hand wash cold"],
    colors: [["Grey Marl", "#8d8c88"], ["Teal", "#2f5d62"]],
    images: [P("20320269"), P("11004121")] },
  { name: "Supima Heavy Tee", slug: "supima-heavy-tee", category: "t-shirts", garment: "tshirt", price: 2490, featured: true,
    description: "Heavyweight cotton tee with a structured drape. The base layer for winter.",
    details: ["240 GSM combed cotton", "Boxy fit", "Pre-shrunk", "Machine wash cold"],
    colors: [["White", "#f2efe8"], ["Black", "#181818"], ["Stone", "#b9ae98"]],
    images: [U("1521572163474-6864f9cf17ab"), P("8498700")] },
  { name: "Boxy Everyday Tee", slug: "long-sleeve-waffle-tee", category: "t-shirts", garment: "tshirt", price: 2290,
    description: "Relaxed, boxy tee in soft mid-weight cotton.",
    details: ["200 GSM cotton", "Boxy fit", "Machine wash cold"],
    colors: [["Black", "#181818"], ["Sky", "#a9c4dc"]],
    images: [U("1622519407650-3df9883f76a5"), U("1564584217132-2271feaeb3c5")] },
  { name: "Fleece-Lined Jogger", slug: "fleece-lined-jogger", category: "trousers", garment: "trousers", price: 4490,
    description: "Tapered jogger with a soft fleece lining and zip pockets.",
    details: ["Brushed fleece lining", "Elastic waist with drawcord", "Zip side pockets", "Machine wash cold"],
    colors: [["Blush", "#d9b3a3"], ["Black", "#181818"]],
    images: [U("1594633312681-425c7b97ccd1"), U("1503342217505-b0a15ec3261c")] },
  { name: "Utility Cargo Trouser", slug: "utility-cargo-trouser", category: "trousers", garment: "trousers", price: 5490, featured: true,
    description: "Relaxed cargo trouser in durable twill with six pockets.",
    details: ["Cotton twill", "Six pockets", "Adjustable hem", "Machine wash cold"],
    colors: [["Black", "#181818"], ["Khaki", "#8a7d5c"]],
    images: [P("15883360"), U("1525507119028-ed4c629a60a3")] },
  { name: "Straight Raw Denim", slug: "straight-raw-denim", category: "trousers", garment: "trousers", price: 6990,
    description: "Straight-leg jeans in rigid 14 oz denim that softens with wear.",
    details: ["14 oz cotton denim", "Straight leg", "Five pockets", "Wash rarely, cold"],
    colors: [["Indigo", "#26324a"], ["Washed Black", "#2b2b2b"]],
    images: [U("1624378439575-d8705ad7ae80"), U("1565084888279-aca607ecce0c")] },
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
      images: p.images,
      featured: Boolean(p.featured),
      active: true,
      categoryId: catIds[p.category],
    };
    const product = await db.product.upsert({ where: { slug: p.slug }, create: { ...data, slug: p.slug }, update: data });
    for (const [colorName, colorHex] of p.colors) {
      for (const size of SIZES) {
        i++;
        const stock = [12, 8, 15, 4, 18, 20, 6, 10, 0, 14][i % 10];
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
