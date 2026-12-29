/**
 * Goods the shop will have, shown as "Coming soon" until the first real product is published. The first 29 names and
 * prices are the owner's file; the others are his wishes of 28 December 2026 and have no price yet. No picture here
 * shows a piece in stock: it is a design picture, a drawing, or a museum piece, and says so.
 * The Shopify store is filled from the same list (`shopify/products.mjs`).
 */
export type ShowPicture = "design" | "drawing" | "museum";
export type ShowPiece = {
  slug: string;
  name: string;
  category: string;
  /** In whole dollars. Null while the owner has not set one. */
  price: number | null;
  was?: number;
  kind: ShowPicture;
  /** One picture, or one for each color. */
  picture: string;
  colors?: { name: string; swatch: string; picture: string }[];
  text: string;
  credit?: string;
};
const at = "/images/alankara",
  cdn = "https://cdn.shopify.com/s/files/1/1043/5543/0693/files",
  goods = (x: string) => `${at}/goods/${x}.webp`,
  kinds = (x: string) => `${at}/kinds/${x}.webp`;
const SILKS = [
  ["Maroon", "#7a0f1c", "maroon"],
  ["Emerald", "#0c5a41", "emerald"],
  ["Royal Blue", "#1c3a8c", "blue"],
  ["Brinjal", "#4a1660", "brinjal"],
  ["Mustard", "#c98a12", "mustard"],
].map(([name, swatch, file]) => ({ name: name!, swatch: swatch!, picture: goods(`saree-${file}`) }));
const PAVADAI = [
  ["Maroon", "#8d1420", "maroon"],
  ["Green", "#0f5a3c", "green"],
  ["Blue", "#1f3f8f", "blue"],
].map(([name, swatch, file]) => ({ name: name!, swatch: swatch!, picture: goods(`pavadai-${file}`) }));
const MUSEUM = {
  lakshmi: {
    picture: `${cdn}/1999.261_web.jpg?v=1798512485`,
    credit: "Votive lamp, South India, 1700s to 1800s. The Cleveland Museum of Art, CC0.",
  },
  krishna: {
    picture: `${cdn}/main-image_c40fdeba-b41d-4626-a836-1d7286d1fea8.jpg?v=1798512485`,
    credit: "Yashoda with the infant Krishna, Tamil Nadu, 12th century. The Met, public domain.",
  },
  ganesha: {
    picture: `${cdn}/main-image.jpg?v=1798512485`,
    credit: "Ganesha, Tamil Nadu, 12th century. The Met, public domain.",
  },
};
type Row = [name: string, category: string, price: number | null, kind: ShowPicture, picture: string, text: string];
const piece = ([name, category, price, kind, picture, text]: Row, more: Partial<ShowPiece> = {}): ShowPiece => ({
  slug: name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, ""),
  name,
  category,
  price,
  kind,
  picture,
  text,
  ...more,
});
export const SHOWCASE: ShowPiece[] = [
  piece([
    "Maharani Lakshmi Haaram",
    "harams",
    89,
    "design",
    kinds("harams"),
    "A long haram in the temple style, with Lakshmi between two elephants.",
  ]),
  piece(
    [
      "Rajkumari Kemp Choker",
      "necklaces-chokers",
      75,
      "design",
      kinds("necklaces-chokers"),
      "A close-fitting necklace with kemp stones and a row of pearls.",
    ],
    { was: 94 },
  ),
  piece([
    "Temple Lakshmi Jhumkas",
    "jhumkas-earrings",
    null,
    "design",
    kinds("jhumkas-earrings"),
    "Bell-shaped jhumkas with pearl drops.",
  ]),
  piece([
    "Heritage Kemp Bangles",
    "bracelets-bangles",
    32,
    "design",
    kinds("bracelets-bangles"),
    "Carved bangles with elephants and red and green stones.",
  ]),
  piece(
    [
      "Kanchipuram Heritage Saree",
      "women",
      129,
      "drawing",
      SILKS[0]!.picture,
      "A silk saree with zari mangoes and a wide temple border. Choose your color.",
    ],
    { colors: SILKS },
  ),
  piece([
    "Maroon Zari Silk",
    "women",
    134,
    "drawing",
    goods("saree-maroon"),
    "Deep maroon silk with a gold zari border.",
  ]),
  piece(
    [
      "Emerald Royal Silk",
      "women",
      111,
      "drawing",
      goods("saree-emerald"),
      "Emerald silk with a contrast border in maroon.",
    ],
    { was: 139 },
  ),
  piece([
    "Ivory Zari Kurta Set",
    "men",
    79,
    "drawing",
    goods("kurta"),
    "A long kurta with a zari placket and matching bottoms.",
  ]),
  piece(["Little Raja Kurta Set", "boys", 54, "drawing", goods("kurtaboy"), "A festive kurta set for boys."]),
  piece(
    [
      "Little Maharani Pattu Pavadai",
      "girls",
      49,
      "drawing",
      PAVADAI[0]!.picture,
      "A silk skirt and blouse for girls, with a zari border. Choose the color of the skirt.",
    ],
    { colors: PAVADAI },
  ),
  piece(
    [
      "Deepa Lakshmi Lamp",
      "brass-deepams",
      null,
      "museum",
      MUSEUM.lakshmi.picture,
      "A lamp in the shape of Lakshmi, who holds the flame in her hands.",
    ],
    { credit: MUSEUM.lakshmi.credit },
  ),
  piece([
    "Brass Kundulu Pair",
    "brass-deepams",
    null,
    "drawing",
    goods("kundulu"),
    "Two standing oil lamps for the left and the right of the pooja room.",
  ]),
  piece([
    "Annapurna Brass Deepam",
    "brass-deepams",
    35,
    "drawing",
    goods("deepam"),
    "A standing brass deepam for daily lighting.",
  ]),
  piece(
    ["Bala Krishna Idol", "idols", null, "museum", MUSEUM.krishna.picture, "Krishna as a child, for the home temple."],
    { credit: MUSEUM.krishna.credit },
  ),
  piece(
    [
      "Ganesha Idol",
      "idols",
      null,
      "museum",
      MUSEUM.ganesha.picture,
      "Ganesha, the remover of obstacles, for the home temple or as a gift.",
    ],
    { credit: MUSEUM.ganesha.credit },
  ),
  piece([
    "Heritage Pooja Thali",
    "home-temple",
    40,
    "drawing",
    goods("thali"),
    "A pooja plate with places for the lamp, kumkum and turmeric.",
  ]),
  piece(["Traditional Brass Bell", "home-temple", 45, "drawing", goods("bell"), "A hand bell for the aarti."]),
  piece([
    "Royal Festive Hamper",
    "festive-gifts",
    59,
    "drawing",
    goods("hamper"),
    "A gift pack for festivals, ready to give.",
  ]),
  piece([
    "Wedding Gift Set",
    "festive-gifts",
    null,
    "drawing",
    goods("giftset"),
    "A gift set in matching boxes for weddings and housewarmings.",
  ]),
  piece([
    "Pooja Gift Pack",
    "festive-gifts",
    null,
    "drawing",
    goods("thali"),
    "A lamp, kumkum and turmeric on a plate, packed as a gift.",
  ]),
  piece(["Heritage Return Gift", "festive-gifts", 51, "drawing", goods("gift"), "Return gifts for your guests."]),
  piece([
    "Bridal Temple Set",
    "bridal-jewellery",
    null,
    "design",
    kinds("bridal-jewellery"),
    "Haram, choker and waist belt made to be worn together.",
  ]),
  piece([
    "Temple Vaddanam",
    "vaddanam",
    null,
    "design",
    kinds("vaddanam"),
    "A waist belt with a temple arch at its center.",
  ]),
  piece([
    "Imperial Emerald Necklace",
    "necklaces-chokers",
    99,
    "design",
    kinds("necklaces-chokers"),
    "A temple necklace with green stones.",
  ]),
  piece(["Imperial Kada", "bracelets-bangles", 30, "design", kinds("bracelets-bangles"), "One broad carved kada."], {
    was: 37,
  }),
  piece([
    "Antique Bracelet Watch",
    "royal-watches",
    49,
    "drawing",
    goods("watch"),
    "A watch on an antique-style bracelet.",
  ]),
  piece(
    ["Royal Kemp Timepiece", "royal-watches", 43, "drawing", goods("watch"), "A watch with a ring of kemp stones."],
    { was: 54 },
  ),
  piece([
    "Daily Pooja Kit",
    "pooja-samagri",
    24,
    "drawing",
    goods("kalash"),
    "The things for a daily pooja in one box.",
  ]),
  piece([
    "Sacred Essentials Set",
    "pooja-samagri",
    29,
    "drawing",
    goods("kalash"),
    "A larger set for festivals and vratams.",
  ]),
  piece(["Sandalwood Dhoop", "pooja-samagri", 9, "drawing", goods("dhoop"), "Dhoop sticks with sandalwood."]),
  piece(["Sambrani Cups", "pooja-samagri", 14, "drawing", goods("cups"), "Sambrani in cups that burn by themselves."]),
  piece(["Pooja Camphor Pack", "pooja-samagri", 8, "drawing", goods("packs"), "Camphor for the aarti."]),
  piece([
    "Camphor Holder",
    "pooja-samagri",
    13,
    "drawing",
    goods("camphor"),
    "A holder with a long handle for camphor.",
  ]),
  piece([
    "Haldi Kumkum Set",
    "pooja-samagri",
    15,
    "drawing",
    goods("kumkum"),
    "Turmeric and kumkum in two small bowls.",
  ]),
  piece(["Traditional Kumkum", "pooja-samagri", 20, "drawing", goods("kumkumone"), "Kumkum in a small bowl."]),
  piece([
    "Silver-tone Karungali Mala",
    "pooja-samagri",
    39,
    "drawing",
    goods("mala"),
    "Karungali beads with silver-tone caps.",
  ]),
  piece(["Classic Karungali Mala", "pooja-samagri", 49, "drawing", goods("mala"), "A mala of karungali beads."]),
  piece(["Karungali Bead Bracelet", "pooja-samagri", 44, "drawing", goods("beads"), "A bracelet of karungali beads."]),
];
/** What a picture is. It stands wherever the picture does. */
export const PICTURE_NOTE: Record<ShowPicture, string> = {
  design: "Design picture",
  drawing: "Drawing, photo to come",
  museum: "Museum piece as example",
};
