import type { Metadata } from "next";
import { InfoPage } from "@/components/store/info-page";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Size guide" };

const ROWS = [
  ["XS", "86", "71", "86"],
  ["S", "91", "76", "91"],
  ["M", "97", "81", "97"],
  ["L", "102", "86", "102"],
  ["XL", "110", "94", "107"],
  ["XXL", "118", "102", "112"],
];

export default function SizeGuidePage() {
  const offered = new Set(site.commerce.sizes);
  return (
    <InfoPage
      eyebrow="Help"
      title="Size guide"
      lede="Measurements are body measurements in centimetres. If you sit between two sizes, take the larger one — our fleece and outerwear are cut with room."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="py-3 font-medium">Size</th>
              <th className="py-3 font-medium">Chest</th>
              <th className="py-3 font-medium">Waist</th>
              <th className="py-3 font-medium">Hip</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.filter(([size]) => offered.has(size)).map(([size, chest, waist, hip]) => (
              <tr key={size} className="border-t border-ink/10">
                <td className="py-3 font-medium">{size}</td>
                <td className="py-3">{chest}</td>
                <td className="py-3">{waist}</td>
                <td className="py-3">{hip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Hoodies and sweatshirts are relaxed. Knits are closer. Trousers are listed by waist. Still unsure? Write to us with your usual size and we will tell you which one to order.</p>
    </InfoPage>
  );
}
