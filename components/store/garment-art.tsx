import { cn } from "@/lib/utils";

/**
 * Hand-drawn SVG garment illustrations used when a product has no photo.
 * type: jacket | puffer | hoodie | sweatshirt | knit | tshirt | trousers
 */
export const GARMENT_TYPES = ["jacket", "puffer", "hoodie", "sweatshirt", "knit", "tshirt", "trousers"] as const;
export type GarmentType = (typeof GARMENT_TYPES)[number];

const LONG_SLEEVE = "M64 34 L86 24 Q100 38 114 24 L136 34 L166 64 Q176 120 182 196 L160 200 L146 104 L144 216 L56 216 L54 104 L40 200 L18 196 Q24 120 34 64 Z";
const TEE = "M62 32 L86 22 Q100 36 114 22 L138 32 L176 62 L156 88 L140 76 L140 218 L60 218 L60 76 L44 88 L24 62 Z";
const TROUSERS = "M58 24 L142 24 L152 226 L112 226 L100 92 L88 226 L48 226 Z";

function isDark(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
}

export function GarmentArt({
  type,
  color = "#2b2b2b",
  className,
  title,
}: {
  type: string;
  color?: string;
  className?: string;
  title?: string;
}) {
  const t = (GARMENT_TYPES as readonly string[]).includes(type) ? (type as GarmentType) : "tshirt";
  const line = isDark(color) ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)";
  const id = `g-${t}-${color.replace("#", "")}`;
  const body = t === "trousers" ? TROUSERS : t === "tshirt" ? TEE : LONG_SLEEVE;

  return (
    <svg viewBox="0 0 200 240" className={cn("h-full w-full", className)} role="img" aria-label={title ?? `${t} illustration`}>
      <defs>
        <linearGradient id={`${id}-shade`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      {t === "hoodie" && <path d="M78 30 Q100 -4 122 30 Q112 44 100 46 Q88 44 78 30 Z" fill={color} stroke={line} strokeWidth="1.2" />}
      <path d={body} fill={color} />
      <path d={body} fill={`url(#${id}-shade)`} />
      <g fill="none" stroke={line} strokeWidth="1.4" strokeLinecap="round">
        {t === "trousers" && (
          <>
            <path d="M58 38 L142 38" />
            <path d="M100 38 L100 92" />
            <path d="M66 46 Q74 62 84 58" />
            <path d="M134 46 Q126 62 116 58" />
            <path d="M74 120 L70 220 M126 120 L130 220" strokeDasharray="2 6" />
          </>
        )}
        {t === "tshirt" && (
          <>
            <path d="M86 22 Q100 44 114 22" />
            <path d="M60 206 L140 206" strokeDasharray="1 4" />
          </>
        )}
        {t !== "trousers" && t !== "tshirt" && (
          <>
            <path d="M58 202 L142 202 M42 186 L160 190" strokeDasharray="1.5 3" />
            <path d="M22 182 L40 185 M178 182 L160 185" />
          </>
        )}
        {t === "sweatshirt" && <path d="M86 24 Q100 46 114 24" />}
        {t === "knit" && (
          <>
            <path d="M86 24 Q100 50 114 24" />
            {[70, 90, 110, 130, 150, 170].map((y) => (
              <path key={y} d={`M60 ${y} q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0`} />
            ))}
          </>
        )}
        {t === "hoodie" && (
          <>
            <path d="M94 46 L92 86 M106 46 L108 86" />
            <path d="M70 150 L130 150 L140 192 L60 192 Z" />
          </>
        )}
        {(t === "jacket" || t === "puffer") && (
          <>
            <path d="M100 38 L100 216" strokeWidth="2" />
            <path d="M86 24 L100 56 L114 24" />
            <path d="M66 156 L84 156 M116 156 L134 156" strokeWidth="2" />
          </>
        )}
        {t === "puffer" &&
          [62, 92, 122, 152, 182].map((y) => <path key={y} d={`M${y < 90 ? 46 : 40} ${y} Q100 ${y + 10} ${y < 90 ? 154 : 160} ${y}`} strokeWidth="1.8" />)}
      </g>
    </svg>
  );
}
