import type { Answer } from "@alankara/shared/dto/answers";
import { HOUSE_CATEGORIES } from "@alankara/shared/utilities/house";
import type { Go } from "./Menu";

type Shop = Answer<"/site/shop">;
export type Kind = { slug: string; name: string; image: string; /** Nothing to buy in it yet. */ soon: boolean };
const go = (c: { name: string; slug: string }) => ({ label: c.name, link: `/shop/${c.slug}` });
const without = <T extends { slug: string }>(all: T[], these: { slug: string }[]) =>
  all.filter((x) => !these.some((y) => y.slug === x.slug));

/** The menu. Until one is published it shows what there is to buy first, then the other categories of the house. */
export function menuOf(s: Shop): Go[] {
  const full = s.categories.filter((c) => c.products > 0),
    inside = (slug: string, house: boolean) => {
      const main = s.categories.find((c) => c.slug === slug),
        real = full.filter((c) => main && c.parent_id === main.id);
      return [
        ...real,
        ...(house
          ? without(
              HOUSE_CATEGORIES.filter((c) => c.parent === slug),
              full,
            )
          : []),
      ].map(go);
    };
  if (s.navigation.length)
    return s.navigation.map((l) => ({ ...l, inside: inside(l.link.replace("/shop/", ""), false) }));
  const mains = full.filter((c) => !c.parent_id),
    chosen = mains.filter((c) => c.featured),
    house = without(
      HOUSE_CATEGORIES.filter((c) => !c.parent),
      mains,
    );
  return [
    { label: "Home", link: "/", inside: [] },
    ...[...(chosen.length ? chosen : mains), ...house]
      .slice(0, 7)
      .map((c) => ({ ...go(c), inside: inside(c.slug, true) })),
    { label: "Shop All", link: "/shop", inside: [] },
  ];
}
/** One tile for each kind of goods. The sub-categories stand for their category. */
export function kindsOf(s: Shop, withEmpty: boolean): Kind[] {
  const full = s.categories.filter((c) => c.products > 0),
    real = full
      .filter((c) => !c.parent_id)
      .flatMap((c) => {
        const sub = full.filter((x) => x.parent_id === c.id);
        return sub.length ? sub : [c];
      })
      .map((c) => ({ slug: c.slug, name: c.name, image: c.image, soon: false })),
    empty = HOUSE_CATEGORIES.filter((c) => !HOUSE_CATEGORIES.some((x) => x.parent === c.slug));
  return [
    ...real,
    ...(withEmpty ? without(empty, full).map((c) => ({ slug: c.slug, name: c.name, image: "", soon: true })) : []),
  ];
}
/** A category of the house with nothing to buy in it yet, so its page can say so. */
export const soonOf = (s: Shop, slug: string) =>
  s.categories.some((c) => c.slug === slug && c.products > 0)
    ? undefined
    : HOUSE_CATEGORIES.find((c) => c.slug === slug);
