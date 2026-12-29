import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { env } from "@/config/env";
import * as starter from "@/services/starter";
import { CATEGORIES, PRODUCTS } from "@/services/starter/list";
import { world, type World } from "../support/setup";
import { shopTools } from "../support/shop";

vi.mock("next/server", () => ({ after: () => undefined }));
let w: World;
const { boss, call } = shopTools(() => w);
const all = async () => {
  for (let i = 0; i < 40; i++) if ((await starter.carry(w.boss)).status === "ready") return;
  throw new Error("The starter list never ends.");
};
const count = async (sql: string) => Number((await w.sql.unsafe(`select count(*) n from ${sql}`))[0]!.n);
beforeAll(async () => {
  w = await world("alankara_starter");
  Object.assign(env(), { SHOPIFY_SHOP: undefined, BOOKS_EVENTS_URL: undefined });
});
afterAll(() => w?.stop());

it("the list is complete, and every number belongs to one product", () => {
  expect(PRODUCTS.map((p) => p.number)).toEqual(Array.from({ length: 29 }, (_, i) => i + 1));
  const known = CATEGORIES.map((c) => c.slug);
  expect(PRODUCTS.filter((p) => !known.includes(p.category))).toEqual([]);
});
it("only an administrator may add it", async () => {
  expect((await call({ ...w.boss, roles: ["sales"] }, "POST", "/catalog/starter")).status).toBe(403);
  expect((await call(null, "GET", "/catalog/starter")).status).toBe(401);
});
it("a real shop gets drafts: no stock, no import check, nothing for customers", async () => {
  // One product, then an interruption, then the owner corrects one of them.
  await starter.carry(w.boss, 0);
  const { done, total, publishes } = await boss("GET", "/catalog/starter");
  expect([done > 0, done < total, total, publishes]).toEqual([true, true, 29, false]);
  await w.sql`update products set name = 'My own name' where code = 'AL-001'`;
  await all();
  await all();
  expect(await boss("GET", "/catalog/starter")).toMatchObject({ status: "ready", done: 29 });
  expect(await count("products where code like 'AL-%'")).toBe(29);
  expect(
    await count("products where code like 'AL-%' and (web_status <> 'draft' or compliance_status <> 'pending')"),
  ).toBe(0);
  expect(await count("inventory_movements")).toBe(0);
  expect(await count("products where name = 'My own name'")).toBe(1);
  const [v] =
    await w.sql`select v.price_minor, v.sale_price_minor from variants v join products p on p.id = v.product_id where p.code = 'AL-002'`;
  expect([Number(v!.price_minor), Number(v!.sale_price_minor)]).toEqual([9400, 7500]);
  expect((await call(null, "GET", "/site/catalog")).data.total).toBe(0);
  expect(await count("publications where entity_type = 'site'")).toBe(0);
});
it("a practice shop sells them as samples", async () => {
  await w.sql`update businesses set is_demo = true`;
  await all();
  const shop = (await call(null, "GET", "/site/shop")).data,
    list = (await call(null, "GET", "/site/catalog?category=temple-jewellery")).data,
    home = (await call(null, "GET", "/site/home")).data.sections;
  expect((await call(null, "GET", "/site/catalog")).data.total).toBe(29);
  expect(shop.navigation.map((l: { label: string }) => l.label)).toEqual([
    "Home",
    "Temple Jewellery",
    "Traditional Wear",
    "Divine Essentials",
    "Royal Watches",
    "Bracelets & Bangles",
    "Festive Gifts",
    "Clearance",
    "Shop All",
  ]);
  const wear = shop.categories.find((c: { slug: string }) => c.slug === "all-traditional-wear");
  expect(wear.products).toBe(6);
  expect(
    shop.categories.filter((c: { parent_id: string }) => c.parent_id === wear.id).map((c: { name: string }) => c.name),
  ).toEqual(["Women", "Men", "Boys", "Girls"]);
  const sale = (await call(null, "GET", "/site/catalog?collection=clearance")).data;
  expect(sale.total).toBe(5);
  expect(shop.collections.slice(0, 3).map((c: { name: string }) => c.name)).toEqual([
    "Wedding Edit",
    "Pooja Essentials",
    "Festive Gifts",
  ]);
  expect(list.products[0]).toMatchObject({ badge: "Sample", buy: "ok", most: 12 });
  expect(home.map((s: { kind: string }) => s.kind)).toEqual([
    "banner",
    "banner",
    "banner",
    "banner",
    "banner",
    "categories",
    "text",
    "featured",
    "collections",
  ]);
  expect(home[7].products).toHaveLength(4);
});
it("only the starter list may publish without a photo", async () => {
  const { id } = await boss("POST", "/products/drafts", { name: "No photo" });
  const r = await call(w.boss, "POST", `/products/${id}/approve-and-publish`, { mode: "sell", note: "" });
  expect(r.error.details.map((x: { path: string }) => x.path)).toContain("photos");
});
