/**
 * Studio looks: a full-body cut-out (public/hero) and the catalogue pieces it is wearing.
 * Used by the home line-up hero and the Lookbook page. The first slug is the hero piece.
 */
export type Look = { id: string; model: string; title: string; note: string; slugs: string[] };

export const LOOKS: Look[] = [
  {
    id: "snowline",
    model: "/hero/look-01.png",
    title: "Snowline",
    note: "A quilted shell over a soft tee, with wool trousers cut straight and long. Warm, light and clean.",
    slugs: ["arctic-quilted-puffer", "wide-wool-trouser", "supima-heavy-tee"],
  },
  {
    id: "town-coat",
    model: "/hero/look-02.png",
    title: "Town coat",
    note: "The camel wrap coat, worn open over a high neck and charcoal wool. One coat for every cold evening.",
    slugs: ["camel-wrap-overcoat", "ribbed-mock-neck-knit", "wide-wool-trouser"],
  },
  {
    id: "sunday-fleece",
    model: "/hero/look-03.png",
    title: "Sunday fleece",
    note: "Heavyweight fleece top and bottom in one quiet tone. The weekend uniform, done properly.",
    slugs: ["heavyweight-pullover-hoodie", "fleece-lined-jogger"],
  },
  {
    id: "cable-olive",
    model: "/hero/look-04.png",
    title: "Cable & olive",
    note: "A chunky ivory cable knit with easy utility trousers. Texture does the work; nothing else needed.",
    slugs: ["cable-knit-sweater", "utility-cargo-trouser"],
  },
  {
    id: "slate-crew",
    model: "/hero/look-05.png",
    title: "Slate crew",
    note: "A dense crewneck tucked loosely over wide trousers. Office on Monday, out on Friday.",
    slugs: ["classic-crew-sweatshirt", "wide-wool-trouser"],
  },
  {
    id: "utility-layer",
    model: "/hero/look-06.png",
    title: "Utility layer",
    note: "Cargo trousers, a heavy tee and an overshirt worn as a light jacket. Layers you can take off as the day warms.",
    slugs: ["utility-cargo-trouser", "city-wool-overshirt", "long-sleeve-heavy-tee"],
  },
];
