/**
 * The eight pieces on the home page rail. Each one points at a real catalogue
 * product and the colour shown in its studio cut-outs (public/home).
 */
export type HomePieceConfig = {
  slug: string;
  short: string;
  colour: string;
  file: string;
  /** Height of the cut-out relative to a regular top (long coats hang lower). */
  hf: number;
};

export const HOME_PIECES: HomePieceConfig[] = [
  { slug: "heavyweight-pullover-hoodie", short: "Hoodie", colour: "Sand", file: "01", hf: 1 },
  { slug: "cable-knit-sweater", short: "Cable Knit", colour: "Ivory", file: "02", hf: 1 },
  { slug: "classic-crew-sweatshirt", short: "Sweatshirt", colour: "Slate", file: "03", hf: 1 },
  { slug: "city-wool-overshirt", short: "Overshirt", colour: "Camel", file: "04", hf: 1.02 },
  { slug: "camel-wrap-overcoat", short: "Overcoat", colour: "Charcoal", file: "05", hf: 1.38 },
  { slug: "merino-crew-knit", short: "Merino Crew", colour: "Navy", file: "06", hf: 1 },
  { slug: "midnight-bomber-jacket", short: "Bomber", colour: "Rust", file: "07", hf: 0.98 },
  { slug: "arctic-quilted-puffer", short: "Puffer", colour: "Black", file: "08", hf: 0.98 },
];

export type HomeSize = { size: string; variantId: string; stock: number };

export type HomePiece = {
  index: number;
  slug: string;
  productId: string;
  name: string;
  short: string;
  colour: string;
  colourHex: string;
  price: number;
  priceLabel: string;
  category: string;
  description: string;
  details: string[];
  garment: string;
  front: string;
  back: string;
  model: string;
  hf: number;
  sizes: HomeSize[];
  href: string;
};
