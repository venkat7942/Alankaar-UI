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
