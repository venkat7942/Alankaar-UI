import { SHOWCASE } from "@alankara/shared/utilities/showcase";
/**
 * The pictures of the house, cut from the owner's design pictures (28 December 2026) without their menus, words and
 * buttons. They show designs, not stock, so every place that uses one says so and none ever stands on a product.
 */
export type HousePicture = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Fills the slide behind the words. The others stand in an arch beside them. */
  wide?: boolean;
  /** What stays in view when the picture is cropped on a phone. */
  focus?: string;
  /** Two small pictures that float beside the arch. */
  floats?: [string, string];
  /** Where the lamps burn, in percent from the left and the top. */
  flames?: [x: number, y: number][];
};
const at = "/images/alankara",
  kinds = (a: string, b: string): [string, string] => [`${at}/kinds/${a}.webp`, `${at}/kinds/${b}.webp`],
  HARAM: HousePicture = {
    src: `${at}/hero/temple-haram.webp`,
    alt: "Long antique gold haram with Lakshmi, two elephants and pearls, on a maroon velvet stand before a temple tower",
    width: 1007,
    height: 668,
    focus: "56% 50%",
    flames: [
      [89.3, 32],
      [98.6, 32],
    ],
  };
/** By the id of the section. A slide with a picture of its own from the Website Manager never uses these. */
export const HOUSE_PICTURES: Record<string, HousePicture> = {
  maharani: {
    src: `${at}/hero/maharani-collection.webp`,
    alt: "Temple jewellery in antique gold on maroon velvet: harams, a choker, jhumkas, bangles and a vaddanam between carved pillars",
    width: 1321,
    height: 732,
    wide: true,
    focus: "58% 60%",
    flames: [
      [17.4, 22.5],
      [81.6, 22.5],
      [83.3, 50.5],
    ],
  },
  harams: { ...HARAM, floats: kinds("necklaces-chokers", "bridal-jewellery") },
  jhumkas: {
    src: `${at}/hero/temple-jhumkas.webp`,
    alt: "Woman in a maroon silk saree wearing gold temple jhumkas, a haram and jasmine, with a temple tower at sunset",
    width: 755,
    height: 500,
    focus: "38% 30%",
    floats: kinds("harams", "bracelets-bangles"),
  },
  bangles: {
    src: `${at}/hero/royal-bangles.webp`,
    alt: "Two carved antique gold bangles with Lakshmi and elephants on maroon velvet, a brass lamp behind them",
    width: 1009,
    height: 668,
    focus: "50% 60%",
    floats: kinds("jhumkas-earrings", "harams"),
    flames: [
      [84.3, 28],
      [98, 28],
    ],
  },
  bridal: {
    src: `${at}/hero/bridal-collection.webp`,
    alt: "Bridal set in antique gold: two harams, a waist belt with elephants and bangles, in a carved mandapam",
    width: 1002,
    height: 662,
    focus: "24% 60%",
    floats: kinds("women", "jhumkas-earrings"),
    flames: [
      [76, 14.5],
      [78, 45.5],
    ],
  },
};
export const PORTRAIT: HousePicture = {
  src: `${at}/hero/maharani-portrait.webp`,
  alt: "Woman in a maroon silk saree with gold temple jewellery, resting her arm on a temple wall at sunset",
  width: 1118,
  height: 693,
};
export { HARAM };
/** By the address of the category, until a category has a picture or a product of its own. */
export const KIND_PICTURES: Record<string, string> = {
  men: `${at}/goods/kurta.webp`,
  boys: `${at}/goods/kurtaboy.webp`,
  girls: `${at}/goods/pavadai-green.webp`,
  idols: SHOWCASE.find((p) => p.category === "idols")!.picture,
  "home-temple": `${at}/goods/bell.webp`,
  "festival-essentials": `${at}/goods/thali.webp`,
  "royal-watches": `${at}/goods/watch.webp`,
  "festive-gifts": `${at}/goods/giftset.webp`,
  ...Object.fromEntries(
    [
      ["temple-jewellery", "harams"],
      ["all-traditional-wear", "women"],
      ["divine-essentials", "pooja-samagri"],
      ...[
        "harams",
        "necklaces-chokers",
        "jhumkas-earrings",
        "bridal-jewellery",
        "vaddanam",
        "women",
        "pooja-samagri",
        "brass-deepams",
        "bracelets-bangles",
      ].map((x) => [x, x]),
    ].map(([slug, file]) => [slug, `${at}/kinds/${file}.webp`]),
  ),
};
