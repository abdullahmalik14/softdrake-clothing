import { DM_Mono, Inter, Instrument_Serif } from "next/font/google";
import { CartDrawer } from "@/components/store/cart-drawer";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

const display = Instrument_Serif({ variable: "--ff-display", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const grotesk = Inter({ variable: "--ff-grotesk", subsets: ["latin"], weight: ["300", "400", "500", "600", "900"], display: "swap" });
const mono = DM_Mono({ variable: "--ff-mono", subsets: ["latin"], weight: ["300", "400", "500"], display: "swap" });

/** The home page has its own rail-style navigation and footer, so it lives outside the store layout. */
export default async function HomeLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <div className={`${display.variable} ${grotesk.variable} ${mono.variable} home-root flex-1`}>
      {children}
      <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
    </div>
  );
}
