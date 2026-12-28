import { HOUSE_CATEGORIES } from "@alankara/shared/utilities/house";

/**
 * The owner's product list (Shopify-products.csv, 28 December 2026): 29 products in the categories and sub-categories of
 * the menu. The prices are examples and nothing here is in stock, so a shop with real records gets them as drafts. A
 * product keeps its number for good, because its code is made from it.
 */
export type StarterCategory = {
  name: string;
  slug: string;
  prefix: string;
  parent?: string;
  /** A usual weight, for practice only. */ grams: number;
};
/** Main categories come before the ones inside them. */
const MORE: Record<string, Pick<StarterCategory, "prefix" | "grams">> = {
  "temple-jewellery": { prefix: "TJ", grams: 120 },
  harams: { prefix: "TH", grams: 140 },
  "necklaces-chokers": { prefix: "NC", grams: 110 },
  "jhumkas-earrings": { prefix: "JE", grams: 40 },
  "bridal-jewellery": { prefix: "BJ", grams: 450 },
  vaddanam: { prefix: "VD", grams: 250 },
  "all-traditional-wear": { prefix: "TW", grams: 0 },
  women: { prefix: "WW", grams: 800 },
  men: { prefix: "MW", grams: 600 },
  boys: { prefix: "BW", grams: 350 },
  girls: { prefix: "GW", grams: 400 },
  "divine-essentials": { prefix: "DE", grams: 0 },
  "pooja-samagri": { prefix: "PS", grams: 200 },
  "brass-deepams": { prefix: "BD", grams: 600 },
  idols: { prefix: "ID", grams: 900 },
  "home-temple": { prefix: "HT", grams: 500 },
  "festival-essentials": { prefix: "FE", grams: 300 },
  "royal-watches": { prefix: "RW", grams: 120 },
  "bracelets-bangles": { prefix: "BB", grams: 90 },
  "festive-gifts": { prefix: "FG", grams: 900 },
};
export const CATEGORIES: StarterCategory[] = HOUSE_CATEGORIES.map((c) => ({ ...c, ...MORE[c.slug]! }));
/** Prices in whole dollars. `was`: the regular price of a product in the clearance. */
export type StarterProduct = {
  number: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  was?: number;
};
export const PRODUCTS: StarterProduct[] = [
  {
    number: 1,
    name: "Maharani Lakshmi Haaram",
    slug: "maharani-lakshmi-haaram",
    category: "harams",
    price: 89,
  },
  {
    number: 2,
    name: "Rajkumari Kemp Choker",
    slug: "rajkumari-kemp-choker",
    category: "necklaces-chokers",
    price: 75,
    was: 94,
  },
  {
    number: 3,
    name: "Imperial Emerald Necklace",
    slug: "imperial-emerald-necklace",
    category: "necklaces-chokers",
    price: 99,
  },
  {
    number: 4,
    name: "Kanchipuram Heritage Saree",
    slug: "kanchipuram-heritage-saree",
    category: "women",
    price: 129,
  },
  { number: 5, name: "Maroon Zari Silk", slug: "maroon-zari-silk", category: "women", price: 134 },
  {
    number: 6,
    name: "Emerald Royal Silk",
    slug: "emerald-royal-silk",
    category: "women",
    price: 111,
    was: 139,
  },
  {
    number: 7,
    name: "Annapurna Brass Deepam",
    slug: "annapurna-brass-deepam",
    category: "brass-deepams",
    price: 35,
  },
  { number: 8, name: "Heritage Pooja Thali", slug: "heritage-pooja-thali", category: "home-temple", price: 40 },
  {
    number: 9,
    name: "Traditional Brass Bell",
    slug: "traditional-brass-bell",
    category: "home-temple",
    price: 45,
  },
  {
    number: 10,
    name: "Silver-tone Karungali Mala",
    slug: "silver-tone-karungali-mala",
    category: "pooja-samagri",
    price: 39,
  },
  {
    number: 11,
    name: "Karungali Bead Bracelet",
    slug: "karungali-bead-bracelet",
    category: "pooja-samagri",
    price: 44,
  },
  { number: 12, name: "Classic Karungali Mala", slug: "classic-karungali-mala", category: "pooja-samagri", price: 49 },
  { number: 13, name: "Antique Bracelet Watch", slug: "antique-bracelet-watch", category: "royal-watches", price: 49 },
  {
    number: 14,
    name: "Royal Kemp Timepiece",
    slug: "royal-kemp-timepiece",
    category: "royal-watches",
    price: 43,
    was: 54,
  },
  {
    number: 15,
    name: "Heritage Kemp Bangles",
    slug: "heritage-kemp-bangles",
    category: "bracelets-bangles",
    price: 32,
  },
  { number: 16, name: "Imperial Kada", slug: "imperial-kada", category: "bracelets-bangles", price: 30, was: 37 },
  {
    number: 17,
    name: "Little Maharani Pattu Pavadai",
    slug: "little-maharani-pattu-pavadai",
    category: "girls",
    price: 49,
  },
  { number: 18, name: "Little Raja Kurta Set", slug: "little-raja-kurta-set", category: "boys", price: 54 },
  { number: 19, name: "Daily Pooja Kit", slug: "daily-pooja-kit", category: "pooja-samagri", price: 24 },
  { number: 20, name: "Sacred Essentials Set", slug: "sacred-essentials-set", category: "pooja-samagri", price: 29 },
  { number: 21, name: "Sandalwood Dhoop", slug: "sandalwood-dhoop", category: "pooja-samagri", price: 9 },
  { number: 22, name: "Sambrani Cups", slug: "sambrani-cups", category: "pooja-samagri", price: 14 },
  { number: 23, name: "Pooja Camphor Pack", slug: "pooja-camphor-pack", category: "pooja-samagri", price: 8 },
  { number: 24, name: "Camphor Holder", slug: "camphor-holder", category: "pooja-samagri", price: 13 },
  { number: 25, name: "Haldi Kumkum Set", slug: "haldi-kumkum-set", category: "pooja-samagri", price: 15 },
  { number: 26, name: "Traditional Kumkum", slug: "traditional-kumkum", category: "pooja-samagri", price: 20 },
  { number: 27, name: "Royal Festive Hamper", slug: "royal-festive-hamper", category: "festive-gifts", price: 59 },
  {
    number: 28,
    name: "Heritage Return Gift",
    slug: "heritage-return-gift",
    category: "festive-gifts",
    price: 51,
    was: 64,
  },
  { number: 29, name: "Ivory Zari Kurta Set", slug: "ivory-zari-kurta-set", category: "men", price: 79 },
];
