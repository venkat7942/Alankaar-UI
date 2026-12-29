import type { Answer } from "@alankara/shared/dto/answers";
import { CLEARANCE, HOUSE_CATEGORIES } from "@alankara/shared/utilities/house";
import type { Go } from "./Menu";
import { KIND_PICTURES } from "./pictures";

type Shop = Answer<"/site/shop">;
export type Kind = {
  slug: string;
  name: string;
  image: string;
  /** Nothing to buy in it yet. */ soon: boolean;
};
const go = (c: { name: string; slug: string }) => ({ label: c.name, link: `/shop/${c.slug}` });
const without = <T extends { slug: string }>(all: T[], these: { slug: string }[]) =>
  all.filter((x) => !these.some((y) => y.slug === x.slug));
/** The shop's own picture once a category has goods, or else the design picture of the house. */
const pictureOf = (s: Shop, slug: string) => {
  const real = s.categories.find((x) => x.slug === slug && x.products > 0);
  return real ? real.image : (KIND_PICTURES[slug] ?? "");
};
/** A category of the house. The shop's own name, picture and goods come first. */
const kindOf = (s: Shop, c: { name: string; slug: string }): Kind => {
  const real = s.categories.find((x) => x.slug === c.slug && x.products > 0);
  return {
    slug: c.slug,
    name: real?.name ?? c.name,
    image: pictureOf(s, c.slug),
    soon: !real,
  };
};

/** The menu. Until one is published it shows the categories of the house, and before them any other that has goods. */
export function menuOf(s: Shop): Go[] {
  const full = s.categories.filter((c) => c.products > 0),
    inside = (slug: string, house: boolean) => {
      const main = s.categories.find((c) => c.slug === slug),
        mine = house ? HOUSE_CATEGORIES.filter((c) => c.parent === slug) : [],
        real = full.filter((c) => main && c.parent_id === main.id);
      return [...without(real, mine), ...mine].map((c) => ({ ...go(c), image: pictureOf(s, c.slug) }));
    };
  if (s.navigation.length)
    return s.navigation.map((l) => ({ ...l, inside: inside(l.link.replace("/shop/", ""), false) }));
  const house = HOUSE_CATEGORIES.filter((c) => !c.parent),
    others = without(
      full.filter((c) => !c.parent_id),
      house,
    ),
    chosen = others.filter((c) => c.featured);
  return [
    { label: "Home", link: "/", inside: [] },
    ...[...(chosen.length ? chosen : others).slice(0, 2), ...house].map((c) => ({
      ...go(c),
      inside: inside(c.slug, true),
    })),
    { ...CLEARANCE, inside: [] },
    { label: "Shop All", link: "/shop", inside: [] },
  ];
}
/** The categories inside one of the house, also the ones without goods. */
export const insideOf = (s: Shop, slug: string): Kind[] =>
  HOUSE_CATEGORIES.filter((c) => c.parent === slug).map((c) => kindOf(s, c));
/** One tile for each main category. Goods in categories of the shop's own stand before those of the house. */
export function kindsOf(s: Shop, withEmpty: boolean): Kind[] {
  const house = HOUSE_CATEGORIES.filter((c) => !c.parent),
    others = without(
      s.categories.filter((c) => c.products > 0 && !c.parent_id),
      house,
    );
  return [...others, ...house].map((c) => kindOf(s, c)).filter((c) => withEmpty || !c.soon);
}
/** A category of the house with nothing to buy in it yet, so its page can say so. */
export const soonOf = (s: Shop, slug: string) =>
  s.categories.some((c) => c.slug === slug && c.products > 0)
    ? undefined
    : HOUSE_CATEGORIES.find((c) => c.slug === slug);
