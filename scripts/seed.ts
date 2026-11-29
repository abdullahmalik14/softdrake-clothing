/* Loads data/catalog.json into Supabase. Safe to re-run: categories and products upsert by slug.
 * Existing variant stock is kept. New colours and sizes are inserted. */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import catalog from "../data/catalog.json";

function loadEnvFile(name: string, override: boolean) {
  const path = resolve(process.cwd(), name);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (override || process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(".env", false);
loadEnvFile(".env.local", true);

function client(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env before seeding.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

const STOCK = [12, 8, 15, 4, 18, 20, 6, 10, 0, 14];

async function main() {
  const db = client();
  const sizes = catalog.sizes;
  const catIds: Record<string, string> = {};

  for (const c of catalog.categories) {
    const { data, error } = await db
      .from("categories")
      .upsert(
        { name: c.name, slug: c.slug, description: c.description, sort_order: c.sortOrder, image: c.image },
        { onConflict: "slug" },
      )
      .select("id, slug")
      .single();
    if (error) throw error;
    catIds[c.slug] = data.id;
  }

  let i = 0;
  for (const p of catalog.products) {
    const categoryId = catIds[p.category];
    if (!categoryId) throw new Error(`Unknown category "${p.category}" on ${p.slug}`);
    const { data: product, error } = await db
      .from("products")
      .upsert(
        {
          name: p.name,
          slug: p.slug,
          description: p.description,
          details: p.details,
          price: p.price,
          compare_at_price: "compareAtPrice" in p ? p.compareAtPrice : null,
          garment: p.garment,
          color: p.colors[0]?.hex ?? "#2b2b2b",
          images: p.images,
          featured: Boolean(p.featured),
          active: true,
          category_id: categoryId,
        },
        { onConflict: "slug" },
      )
      .select("id")
      .single();
    if (error) throw error;

    const { data: existing, error: existingError } = await db.from("variants").select("id, size, color_name").eq("product_id", product.id);
    if (existingError) throw existingError;
    const have = new Map((existing ?? []).map((row) => [`${row.size}|${row.color_name}`, row.id]));
    const fresh: { product_id: string; size: string; color_name: string; color_hex: string; stock: number }[] = [];

    for (const color of p.colors) {
      for (const size of sizes) {
        i++;
        const key = `${size}|${color.name}`;
        const id = have.get(key);
        if (id) {
          const { error: updateError } = await db.from("variants").update({ color_hex: color.hex }).eq("id", id);
          if (updateError) throw updateError;
        } else {
          fresh.push({
            product_id: product.id,
            size,
            color_name: color.name,
            color_hex: color.hex,
            stock: STOCK[i % STOCK.length],
          });
        }
      }
    }
    if (fresh.length) {
      const { error: insertError } = await db.from("variants").insert(fresh);
      if (insertError) throw insertError;
    }
  }

  console.log(`Loaded ${catalog.categories.length} categories and ${catalog.products.length} products from data/catalog.json.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
