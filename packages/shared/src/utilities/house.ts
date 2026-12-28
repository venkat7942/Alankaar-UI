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
/**
 * The home page of the house. The banners at the top are the slides of the hero, and their ids choose the picture of the
 * house for a slide without one of its own. The website shows it until the owner publishes one, and
 * the starter list saves it as the draft.
 */
export const HOUSE_HOME: HomeSection[] = [
  section({
    id: "maharani",
    kind: "banner",
    eyebrow: "The Maharani Collection",
    title: "Born of Royalty.",
    text: "Timeless ornaments. Regal silks.\nThe richness of Indian heritage, for every generation.",
    button: "Discover the collection",
    link: "/shop/temple-jewellery",
  }),
  section({
    id: "harams",
    kind: "banner",
    eyebrow: "Royal Temple Haram",
    title: "Heritage in Every Detail.",
    text: "Discover timeless temple-inspired necklaces.",
    button: "Explore harams",
    link: "/shop/harams",
  }),
  section({
    id: "jhumkas",
    kind: "banner",
    eyebrow: "Temple Jhumkas",
    title: "Grace in Every Ornament.",
    text: "Traditional craftsmanship, timeless elegance.",
    button: "Shop jhumkas",
    link: "/shop/jhumkas-earrings",
  }),
  section({
    id: "bangles",
    kind: "banner",
    eyebrow: "Royal Bangles",
    title: "Adorned in Tradition.",
    text: "Celebrate heritage with every detail.",
    button: "Explore bangles",
    link: "/shop/bracelets-bangles",
  }),
  section({
    id: "bridal",
    kind: "banner",
    eyebrow: "The Divine Bridal Collection",
    title: "A Legacy of Elegance.",
    text: "Jewellery inspired by generations of Indian tradition.",
    button: "Shop bridal collection",
    link: "/shop/bridal-jewellery",
  }),
  section({
    id: "categories",
    kind: "categories",
    eyebrow: "Curated for every tradition",
    title: "Shop by Collection",
    text: "A celebration of craftsmanship, culture and timeless beauty.",
  }),
  section({
    id: "sarees",
    kind: "text",
    eyebrow: "The heritage edit",
    title: "Woven for Royalty",
    text: "Traditional silk and intricate zari, inspired by India's royal wardrobes.",
    button: "Explore Sarees",
    link: "/shop/women",
  }),
  section({ id: "favourites", kind: "featured", eyebrow: "Treasures of the house", title: "Royal Favourites" }),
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
  { name: "Harams", slug: "harams", parent: "temple-jewellery" },
  { name: "Necklaces & Chokers", slug: "necklaces-chokers", parent: "temple-jewellery" },
  { name: "Jhumkas & Earrings", slug: "jhumkas-earrings", parent: "temple-jewellery" },
  { name: "Bridal Jewellery", slug: "bridal-jewellery", parent: "temple-jewellery" },
  { name: "Vaddanam", slug: "vaddanam", parent: "temple-jewellery" },
  { name: "Traditional Wear", slug: "all-traditional-wear" },
  { name: "Women", slug: "women", parent: "all-traditional-wear" },
  { name: "Men", slug: "men", parent: "all-traditional-wear" },
  { name: "Boys", slug: "boys", parent: "all-traditional-wear" },
  { name: "Girls", slug: "girls", parent: "all-traditional-wear" },
  { name: "Divine Essentials", slug: "divine-essentials" },
  { name: "Pooja Essentials", slug: "pooja-samagri", parent: "divine-essentials" },
  { name: "Brass Deepams", slug: "brass-deepams", parent: "divine-essentials" },
  { name: "Idols", slug: "idols", parent: "divine-essentials" },
  { name: "Home Temple Accessories", slug: "home-temple", parent: "divine-essentials" },
  { name: "Festival Essentials", slug: "festival-essentials", parent: "divine-essentials" },
  { name: "Royal Watches", slug: "royal-watches" },
  { name: "Bracelets & Bangles", slug: "bracelets-bangles" },
  { name: "Festive Gifts", slug: "festive-gifts" },
];
/** Everything on sale. It fills itself, so it is a filter and not a category. */
export const CLEARANCE = { label: "Clearance", link: "/shop?sale=1" };
