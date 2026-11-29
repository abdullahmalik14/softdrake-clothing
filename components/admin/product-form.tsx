"use client";

import * as React from "react";
import { Loader2, Plus, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { saveProduct } from "@/app/actions/admin";
import { useFormAction } from "@/hooks/use-form-action";
import { GARMENT_TYPES, GarmentArt } from "@/components/store/garment-art";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Input, Label, Select, Textarea } from "@/components/ui/input";

type VariantRow = { key: string; id?: string; size: string; colorName: string; colorHex: string; stock: number; sku?: string | null };
export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  details: string[];
  price: number;
  compareAtPrice: number | null;
  images: string[];
  garment: string;
  color: string;
  featured: boolean;
  active: boolean;
  categoryId: string | null;
  variants: Omit<VariantRow, "key">[];
};

let counter = 0;
const k = () => `row-${++counter}`;

export function ProductForm({ product, categories, sizes }: { product?: ProductFormData; categories: { id: string; name: string }[]; sizes: string[] }) {
  const { state, pending, onSubmit } = useFormAction(saveProduct);
  const [rows, setRows] = React.useState<VariantRow[]>(() => (product?.variants ?? []).map((v) => ({ ...v, key: k() })));
  const [garment, setGarment] = React.useState(product?.garment ?? "hoodie");
  const [color, setColor] = React.useState(product?.color ?? "#2b2b2b");
  const [gen, setGen] = React.useState({ colorName: "Black", colorHex: "#1c1c1c", stock: 10, sizes: ["S", "M", "L", "XL"] });

  React.useEffect(() => {
    if (state.ok && state.message) toast.success(state.message);
    if (state.error) toast.error(state.error);
  }, [state]);

  const update = (key: string, patch: Partial<VariantRow>) => setRows((r) => r.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const totalStock = rows.reduce((n, r) => n + (Number(r.stock) || 0), 0);

  function generate() {
    setRows((r) => {
      const existing = new Set(r.map((x) => `${x.size}|${x.colorName}`.toLowerCase()));
      const add = gen.sizes
        .filter((s) => !existing.has(`${s}|${gen.colorName}`.toLowerCase()))
        .map((s) => ({ key: k(), size: s, colorName: gen.colorName, colorHex: gen.colorHex, stock: gen.stock }));
      return [...r, ...add];
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]" data-testid="product-form">
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(rows.map((r) => ({ id: r.id, size: r.size, colorName: r.colorName, colorHex: r.colorHex, stock: r.stock, sku: r.sku ?? null })))} />
      <div className="space-y-6">
        <Card className="space-y-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={product?.name} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="slug">URL slug</Label>
              <Input id="slug" name="slug" defaultValue={product?.slug} placeholder="auto from name" />
            </div>
            <div>
              <Label htmlFor="categoryId">Category</Label>
              <Select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""}>
                <option value="">— None —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={product?.description} rows={4} />
          </div>
          <div>
            <Label htmlFor="details">Details & care (one per line)</Label>
            <Textarea id="details" name="details" defaultValue={product?.details.join("\n")} rows={4} />
          </div>
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-medium">Variants & stock</h2>
            <span className="text-sm text-muted">{rows.length} variants · {totalStock} in stock</span>
          </div>
          <div className="mt-4 rounded-[2px] bg-ink/[0.03] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Quick add a colour in many sizes</p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <Input className="w-36" value={gen.colorName} onChange={(e) => setGen({ ...gen, colorName: e.target.value })} aria-label="Colour name" />
              <input type="color" value={gen.colorHex} onChange={(e) => setGen({ ...gen, colorHex: e.target.value })} className="h-11 w-12 rounded-[2px] border border-ink/15" aria-label="Colour" />
              <Input className="w-24" type="number" min={0} value={gen.stock} onChange={(e) => setGen({ ...gen, stock: Number(e.target.value) })} aria-label="Stock each" />
              <div className="flex flex-wrap gap-1">
                {sizes.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setGen((g) => ({ ...g, sizes: g.sizes.includes(s) ? g.sizes.filter((x) => x !== s) : [...g.sizes, s] }))}
                    className={`h-9 min-w-9 rounded-[2px] border px-2 text-xs ${gen.sizes.includes(s) ? "border-ink bg-ink text-paper" : "border-ink/15 bg-cream"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <Button type="button" size="sm" variant="outline" onClick={generate}><Wand2 className="h-4 w-4" /> Add</Button>
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs uppercase tracking-[0.12em] text-muted">
                <tr><th className="py-2">Size</th><th>Colour</th><th></th><th>Stock</th><th>SKU</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key} className="border-t border-ink/5">
                    <td className="py-2 pr-2"><Input className="h-9 w-20" value={r.size} onChange={(e) => update(r.key, { size: e.target.value })} aria-label="Size" /></td>
                    <td className="pr-2"><Input className="h-9" value={r.colorName} onChange={(e) => update(r.key, { colorName: e.target.value })} aria-label="Colour name" /></td>
                    <td className="pr-2"><input type="color" value={r.colorHex} onChange={(e) => update(r.key, { colorHex: e.target.value })} className="h-9 w-10 rounded border border-ink/15" aria-label="Colour" /></td>
                    <td className="pr-2"><Input className="h-9 w-24" type="number" min={0} value={r.stock} onChange={(e) => update(r.key, { stock: Number(e.target.value) })} aria-label="Stock" /></td>
                    <td className="pr-2"><Input className="h-9 w-32" value={r.sku ?? ""} onChange={(e) => update(r.key, { sku: e.target.value })} aria-label="SKU" /></td>
                    <td><button type="button" onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))} className="p-2 text-muted hover:text-rose-600" aria-label="Remove variant"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => setRows((r) => [...r, { key: k(), size: "M", colorName: "Black", colorHex: "#1c1c1c", stock: 0 }])}>
              <Plus className="h-4 w-4" /> Add variant
            </Button>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price">Price</Label>
              <Input id="price" name="price" type="number" min={0} defaultValue={product?.price} required />
            </div>
            <div>
              <Label htmlFor="compareAtPrice">Compare-at price</Label>
              <Input id="compareAtPrice" name="compareAtPrice" type="number" min={0} defaultValue={product?.compareAtPrice ?? ""} placeholder="optional" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm"><Checkbox name="active" defaultChecked={product?.active ?? true} /> Visible in store</label>
          <label className="flex items-center gap-2 text-sm"><Checkbox name="featured" defaultChecked={product?.featured ?? false} /> Featured on the hanger rail</label>
        </Card>
        <Card className="space-y-4">
          <h2 className="font-medium">Images</h2>
          <div>
            <Label htmlFor="images">Image URLs (one per line)</Label>
            <Textarea id="images" name="images" defaultValue={product?.images.join("\n")} rows={3} placeholder="https://… (leave empty to use the illustration below)" />
          </div>
          <div className="grid grid-cols-[1fr_120px] gap-4">
            <div className="space-y-4">
              <div>
                <Label htmlFor="garment">Illustration type</Label>
                <Select id="garment" name="garment" value={garment} onChange={(e) => setGarment(e.target.value)}>
                  {GARMENT_TYPES.map((g) => <option key={g} value={g}>{g}</option>)}
                </Select>
              </div>
              <div>
                <Label htmlFor="color">Illustration colour</Label>
                <input id="color" name="color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-full rounded-[2px] border border-ink/15" />
              </div>
            </div>
            <div className="rounded-[2px] bg-stone p-3"><GarmentArt type={garment} color={color} /></div>
          </div>
        </Card>
        <Button type="submit" size="lg" className="w-full" disabled={pending} data-testid="product-save">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} {product?.id ? "Save changes" : "Create product"}
        </Button>
      </div>
    </form>
  );
}
