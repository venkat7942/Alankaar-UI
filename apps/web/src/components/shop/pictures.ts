/**
 * The picture of the house, for a home page that has none of its own yet. A museum piece, free of rights, only cropped
 * and made smaller. The caption always says that it is not for sale here.
 */
export type HousePicture = { name: string; alt: string; caption: string; width: number; height: number };
/** CC0: commons.wikimedia.org, “Pair of earrings, northern India, 19th century, … Honolulu Academy of Arts”, by Hiart. */
export const EARRINGS: HousePicture = {
  name: "earrings",
  alt: "Two long gold earrings with crescents and hundreds of small pearls, on marigold cloth",
  caption: "Earrings, northern India, 19th century. Honolulu Museum of Art, not for sale.",
  width: 960,
  height: 1280,
};
