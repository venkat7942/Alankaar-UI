import { readFile } from "node:fs/promises";
import path from "node:path";
import { connected } from "@/config/env";
import * as base from "@/repositories/base";
import { read, write } from "@/repositories/db";
import * as site from "@/repositories/site";
import * as v from "@/validators/catalog";
import type { Actor } from "@alankara/shared/types/actor";
import { HOUSE_HOME } from "@alankara/shared/utilities/house";
import { business, defaultWarehouse, requireRole } from "../common";
import * as config from "../config";
import { addPhoto } from "../demo/acts";
import { openingStock } from "../inventory";
import * as products from "../products";
import { publish } from "../publishing";
import * as website from "../website";
import { STARTER, type StarterCategory } from "./list";

/**
 * Adds the owner's product list through the same services as the screens. A practice shop sells it as samples. A shop with
 * real records gets drafts: no stock, no import check, nothing on the website. It can be stopped and continued at any
 * product, and never changes one that is already finished.
 */
const SLICE = 15_000;
type Item = { category: StarterCategory; number: number; name: string; price: number };
const ITEMS: Item[] = STARTER.flatMap((category) =>
  category.products.map(([name, price], i) => ({ category, number: category.first + i, name, price })),
);
const codeOf = (number: number) => `AL-${String(number + 1).padStart(3, "0")}`;
const FAVOURITES = [0, 21, 25, 26];
/** What an occasion holds, and the photo that stands for it. */
const OCCASIONS = [
  { name: "Wedding Edit", slug: "wedding-edit", holds: ["temple-jewellery", "traditional-sarees"], photo: "21" },
  {
    name: "Pooja Essentials",
    slug: "pooja-essentials",
    holds: ["divine-essentials", "pooja-samagri", "dhoop-and-fragrance", "camphor", "kumkum-and-turmeric"],
    photo: "room",
  },
  { name: "Festive Gifts", slug: "festive-gifts", holds: ["festive-gifts"], photo: "" },
];
const MENU = [
  ...STARTER.filter((c) => c.menu && c.slug !== "karungali-mala"),
  ...STARTER.filter((c) => c.slug === "karungali-mala"),
];
/** The photos are not part of the repository, because the right to publish them is not confirmed. See starter-photos/README.md. */
const photo = (name: string | number) =>
  readFile(path.join(process.cwd(), "starter-photos", `${name}.jpg`)).catch(() => null);

const state = (actor: Actor) =>
  read({ ...actor, system: true }, async (tx) => {
    const found = await base.list(tx, "products", { code: ITEMS.map((i) => codeOf(i.number)) }),
      variants = found.length
        ? await base.list(tx, "variants", { product_id: found.map((p) => p.id) }, "sku", false, 5000)
        : [],
      { is_demo, id } = await business(tx),
      collections = await base.list(tx, "collections", { slug: OCCASIONS.map((o) => o.slug) }),
      // Outside systems must never receive samples.
      publishes = is_demo && !connected.shopify() && !connected.books();
    const finished = new Set(
      found
        .filter((p) =>
          publishes ? p.web_status !== "draft" : variants.some((x) => x.product_id === p.id && x.price_minor),
        )
        .map((p) => p.code),
    );
    return {
      business: id,
      publishes,
      ids: new Map(found.map((p) => [p.code, p.id])),
      left: ITEMS.filter((i) => !finished.has(codeOf(i.number))),
      collections,
    };
  });
const shown = (s: Awaited<ReturnType<typeof state>>, error = "") => ({
  status: (error || (!s.left.length && s.collections.length === OCCASIONS.length) ? "ready" : "running") as
    "running" | "ready",
  done: ITEMS.length - s.left.length,
  total: ITEMS.length,
  doing: s.left[0]?.name ?? "",
  error,
  publishes: s.publishes,
});
export async function overview(actor: Actor) {
  requireRole(actor);
  return shown(await state(actor));
}
export async function carry(actor: Actor, milliseconds = SLICE) {
  requireRole(actor);
  const until = Date.now() + milliseconds,
    s = await state(actor),
    categories = await addCategories(actor);
  for (const item of s.left) {
    if (Date.now() > until) break;
    await addProduct(actor, item, categories.get(item.category.slug)!, s.publishes);
  }
  const now = await state(actor);
  if (now.left.length) return shown(now);
  await addOccasions(actor, now);
  await dressWebsite(actor, now);
  return shown(await state(actor));
}
async function addCategories(actor: Actor) {
  const all = await read(actor, (tx) => base.list(tx, "categories")),
    ids = new Map(all.map((c) => [c.slug, c.id]));
  for (const [i, c] of STARTER.entries()) {
    if (ids.has(c.slug)) continue;
    const row = await config.saveCategory(
      actor,
      null,
      v.category.parse({ parent_id: null, name: c.name, slug: c.slug, sku_prefix: c.prefix, featured: c.menu }),
    );
    // After the main categories that are there already, in the order of the list.
    await write(actor, (tx) => base.update(tx, "categories", row.id, { sort: 100 + i }));
    ids.set(c.slug, row.id);
  }
  return ids;
}
async function addProduct(actor: Actor, item: Item, categoryId: string, publishes: boolean) {
  const code = codeOf(item.number);
  const id = await write(actor, async (tx) => {
    // Two open tabs make one product.
    await base.advisoryLock(tx, `starter:${code}`);
    const known = await base.find(tx, "products", { code });
    if (known) return known.id;
    const made = await products.createIn(tx, actor, { name: item.name, category_id: categoryId });
    await base.update(tx, "products", made.id, { code });
    return made.id;
  });
  await products.save(actor, id, {
    web_sort: item.number,
    featured: FAVOURITES.includes(item.number),
    ...(publishes && {
      badge: "Sample",
      short_description: "Inspired by the timeless richness of Indian heritage.",
      description:
        "Inspired by the timeless richness of Indian heritage.\n\nA sample with a sample price. The photo, where there is one, shows the style and not this exact piece.",
      compliance_status: "cleared",
    }),
  });
  await products.addVariants(actor, id, [{}]);
  const [variant] = await read(actor, (tx) => base.list(tx, "variants", { product_id: id })),
    image = await photo(item.number);
  if (image && !(await read(actor, (tx) => base.find(tx, "documents", { owner_type: "product", owner_id: id })))) {
    const document_id = await addPhoto(actor, "product", id, image, `${code}.jpg`);
    await products.saveImages(actor, id, [
      { document_id, alt: `${item.name}, a picture of the style`, variant_id: null },
    ]);
  }
  if (publishes) {
    const bin = await read(actor, async (tx) =>
      base.find(tx, "bins", { warehouse_id: (await defaultWarehouse(tx)).id }),
    );
    await openingStock(actor, id, {
      idempotency_key: `starter:${code}`,
      bin_id: bin!.id,
      in_books: true,
      lines: [{ variant_id: variant!.id, quantity: 12, unit_cost_minor: item.price * 40 }],
    });
  }
  // The price comes last for a draft, and the publication for a sample: they say that the product is finished.
  await products.saveVariants(actor, id, {
    variants: [
      {
        id: variant!.id,
        ...(publishes && { weight_g: item.category.grams }),
        price_minor: item.price * 100,
        price_reason: "Example price of the starter list",
      },
    ],
  });
  if (publishes) await publish(actor, id, { mode: "sell", note: "Starter list" }, { withoutPhoto: true });
}
type State = Awaited<ReturnType<typeof state>>;
const picture = async (actor: Actor, s: State, name: string) => {
  const file = name && (await photo(name));
  return file ? `site/${await addPhoto(actor, "site", s.business, file, `${name}.jpg`)}` : "";
};
async function addOccasions(actor: Actor, s: State) {
  for (const [i, o] of OCCASIONS.entries()) {
    if (s.collections.some((c) => c.slug === o.slug)) continue;
    const { id } = await config.saveCollection(
      actor,
      null,
      v.collection.parse({
        name: o.name,
        slug: o.slug,
        image_path: await picture(actor, s, o.photo),
        visible_from: null,
        visible_to: null,
        featured: true,
        product_ids: ITEMS.filter((i) => o.holds.includes(i.category.slug)).map((i) => s.ids.get(codeOf(i.number))!),
      }),
    );
    // Before the collections that came with the app: the home page shows the first three.
    await write(actor, (tx) => base.update(tx, "collections", id, { sort: i - OCCASIONS.length }));
  }
}
/** Replaces the drafts that came with the app. What the owner wrote or published stays. */
async function dressWebsite(actor: Actor, s: State) {
  const { home, menu, unpublished } = await read({ ...actor, system: true }, async (tx) => {
    const live = (await site.published(tx)).map((p) => p.entity_id),
      parts = await base.list(tx, "site_content", { key: ["home", "navigation"] }),
      fresh = (key: string, text: string) =>
        !live.includes(key) && JSON.stringify(parts.find((p) => p.key === key)?.draft).includes(text);
    return {
      home: fresh("home", "Drawn by hand, worn for years"),
      menu: fresh("navigation", "/shop/womens-ethnic-wear"),
      unpublished: ["home", "navigation"].filter((key) => !live.includes(key)),
    };
  });
  if (home) {
    const band = await picture(actor, s, "26");
    await website.save(actor, "home", {
      sections: HOUSE_HOME.map((x) => (x.id === "sarees" ? { ...x, image: band } : x)),
    });
  }
  if (menu)
    await website.save(actor, "navigation", {
      links: [
        { label: "Home", link: "/" },
        ...MENU.map((c) => ({ label: c.name, link: `/shop/${c.slug}` })),
        { label: "Shop All", link: "/shop" },
      ],
    });
  if (s.publishes && unpublished.length) await website.publish(actor, unpublished, "Starter list");
}
