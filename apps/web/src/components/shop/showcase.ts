import type { SiteCard, SiteProduct } from "@alankara/shared/dto/site";
import { HOUSE_CATEGORIES } from "@alankara/shared/utilities/house";
import { PICTURE_NOTE, SHOWCASE, type ShowPiece } from "@alankara/shared/utilities/showcase";

/** The coming pieces in the shape of real products, so the same cards and the same page show them. */
const picture = (src: string, p: ShowPiece, variant_id: string | null = null) => ({
  small: src,
  medium: src,
  large: src,
  alt: `${p.name}. ${PICTURE_NOTE[p.kind]}.`,
  width: 960,
  height: 1200,
  variant_id,
});
const id = (p: ShowPiece, color = "") => `coming-${p.slug}${color && `-${color}`}`;
export const cardOf = (p: ShowPiece): SiteCard => ({
  id: id(p),
  slug: p.slug,
  name: p.name,
  short: p.text,
  badge: PICTURE_NOTE[p.kind],
  image: picture(p.picture, p),
  second_image: null,
  from_minor: p.price && p.price * 100,
  to_minor: p.price && p.price * 100,
  was_minor: p.was ? p.was * 100 : null,
  buy: "coming_soon",
  left: null,
  colors: (p.colors ?? []).map((c) => ({ label: c.name, swatch: c.swatch })),
  variant_id: null,
  most: 0,
});
const within = (slug: string) => [slug, ...HOUSE_CATEGORIES.filter((c) => c.parent === slug).map((c) => c.slug)];
/** All of them, or those of a category and what is inside it. */
export const coming = (category?: string) =>
  SHOWCASE.filter((p) => !category || within(category).includes(p.category)).map(cardOf);
export function comingPiece(slug: string): SiteProduct | undefined {
  const p = SHOWCASE.find((x) => x.slug === slug);
  if (!p) return;
  const own = HOUSE_CATEGORIES.find((c) => c.slug === p.category)!,
    above = HOUSE_CATEGORIES.find((c) => c.slug === own.parent),
    variant = (color?: string) => ({
      id: id(p, color),
      sku: "",
      title: color ?? "",
      options: (color ? { color } : {}) as Record<string, string>,
      price_minor: p.price && p.price * 100,
      was_minor: p.was ? p.was * 100 : null,
      buy: "coming_soon" as const,
      left: null,
      most: 0,
    });
  return {
    id: id(p),
    slug: p.slug,
    name: p.name,
    short: p.text,
    description: [p.text, p.credit && `Picture: ${p.credit} It is an example, and not for sale.`]
      .filter(Boolean)
      .join("\n\n"),
    brand: "",
    origin: "IN",
    care: "",
    unit: "",
    video: "",
    badge: PICTURE_NOTE[p.kind],
    crumbs: [above, own].flatMap((c) => (c ? [{ name: c.name, slug: c.slug }] : [])),
    images: p.colors ? p.colors.map((c) => picture(c.picture, p, id(p, c.name))) : [picture(p.picture, p)],
    options: p.colors
      ? [
          {
            key: "color",
            label: "Color",
            choices: p.colors.map((c) => ({ value: c.name, label: c.name, swatch: c.swatch })),
          },
        ]
      : [],
    facts: [],
    size_chart: "",
    variants: p.colors ? p.colors.map((c) => variant(c.name)) : [variant()],
    collections: [],
    related: coming(p.category === own.slug && above ? above.slug : p.category)
      .filter((c) => c.slug !== slug)
      .slice(0, 4),
    meta_title: p.name,
    meta_description: p.text,
    published_at: null,
  };
}
