import type { HomeSection } from "../dto/site";

const section = (s: Pick<HomeSection, "id" | "kind" | "title"> & Partial<HomeSection>): HomeSection => ({
  eyebrow: "",
  text: "",
  button: "",
  link: "",
  image: "",
  collection: "",
  hidden: false,
  ...s,
});
/** The home page of the house. The website shows it until the owner publishes one, and the starter list saves it as the draft. */
export const HOUSE_HOME: HomeSection[] = [
  section({
    id: "hero",
    kind: "banner",
    eyebrow: "The Maharani Collection",
    title: "Born of Royalty.",
    text: "Timeless ornaments. Regal silks.\nThe richness of Indian heritage, for every generation.",
    button: "Discover the collection",
    link: "/shop/temple-jewellery",
  }),
  section({
    id: "categories",
    kind: "categories",
    eyebrow: "Curated for every tradition",
    title: "Explore Our Collections",
    text: "A celebration of craftsmanship, culture and timeless beauty. Women · Men · Boys · Girls · Unisex",
  }),
  section({
    id: "sarees",
    kind: "text",
    eyebrow: "The heritage edit",
    title: "Woven for Royalty",
    text: "Traditional silk and intricate zari, inspired by India's royal wardrobes.",
    button: "Explore Sarees",
    link: "/shop/traditional-sarees",
  }),
  section({ id: "favourites", kind: "featured", eyebrow: "Treasures of Alankara", title: "Royal Favourites" }),
  section({
    id: "occasions",
    kind: "collections",
    eyebrow: "For life's beautiful moments",
    title: "Celebrate Every Occasion",
  }),
];
export const HOUSE_LINE = "Never Miss India, Wherever You Are. ✦ Bringing Indian Heritage to Your Doorstep.";
/** The categories of the house. The menu names them until the owner publishes a menu, also while one is still empty. */
export type HouseCategory = { name: string; slug: string; parent?: string };
/** Main categories come before the ones inside them. */
export const HOUSE_CATEGORIES: HouseCategory[] = [
  { name: "Temple Jewellery", slug: "temple-jewellery" },
  { name: "Traditional Wear", slug: "all-traditional-wear" },
  { name: "Men", slug: "men", parent: "all-traditional-wear" },
  { name: "Boys", slug: "boys", parent: "all-traditional-wear" },
  { name: "Girls", slug: "girls", parent: "all-traditional-wear" },
  { name: "Traditional Sarees", slug: "traditional-sarees", parent: "all-traditional-wear" },
  { name: "Divine Essentials", slug: "divine-essentials" },
  { name: "Lamps, Thalis & Bells", slug: "ritual-brassware", parent: "divine-essentials" },
  { name: "Karungali Mala", slug: "karungali-mala", parent: "divine-essentials" },
  { name: "Pooja Samagri", slug: "pooja-samagri", parent: "divine-essentials" },
  { name: "Dhoop & Fragrance", slug: "dhoop-fragrance", parent: "divine-essentials" },
  { name: "Camphor", slug: "camphor", parent: "divine-essentials" },
  { name: "Kumkum & Turmeric", slug: "kumkum-turmeric", parent: "divine-essentials" },
  { name: "Royal Watches", slug: "royal-watches" },
  { name: "Bracelets & Bangles", slug: "bracelets-bangles" },
  { name: "Festive Gifts", slug: "festive-gifts" },
];
