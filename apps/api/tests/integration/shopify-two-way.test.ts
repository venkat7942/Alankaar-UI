import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { plainText } from "@/integrations/shopify/adapter";
import * as costing from "@/services/costing";
import * as inventory from "@/services/inventory";
import * as jobs from "@/services/jobs";
import * as orders from "@/services/orders";
import * as products from "@/services/products";
import * as shopify from "@/services/shopify";
import * as two from "@/services/shopify-products";
import * as av from "@/validators/admin";
import type { Actor } from "@alankara/shared/types/actor";
import { LOCATION } from "../support/providers";
import { shopTools } from "../support/shop";
import { world, type World } from "../support/setup";

// Next runs this after the answer was sent. There is no such moment in a test.
vi.mock("next/server", () => ({ after: () => undefined }));

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
let w: World, s: Actor;
beforeAll(async () => {
  w = await world("alankara_two_way");
  s = await w.supplier("two-way@supplier.test");
  await shopify.mapLocation(w.boss, { warehouse_id: w.warehouse.id, location_id: LOCATION });
});
afterAll(() => w?.stop());

const product = async (id: string) => (await w.sql`select * from products where id = ${id}`)[0]!;
const variants = (id: string) => w.sql`select * from variants where product_id = ${id} order by sku`;
const add = (variantId: string, quantity: number) =>
  inventory.adjust(
    w.boss,
    av.adjustment.parse({
      idempotency_key: crypto.randomUUID(),
      variant_id: variantId,
      bin_id: w.bin,
      quantity,
      reason: "count",
      unit_cost_minor: 500,
    }),
  );
const send = async () => {
  for (let i = 0; i < 4; i++) expect(await jobs.sendToShopify()).toMatchObject({ failed: 0 });
};
const message = async (topic: string, payload: object) => {
  const m = w.providers.webhook(topic, payload);
  await shopify.acceptWebhook(Buffer.from(m.body), new Headers(m.headers));
  expect(await jobs.handleWebhooks()).toMatchObject({ failed: 0 });
};
const number = (gid: string) => Number(gid.split("/").pop());
let n = 0;
/** A product that somebody typed into Shopify, brought in here. */
async function fromShopify(more: Any = {}, variant: Any = {}) {
  const p = w.providers.addProduct({
    title: `Necklace ${++n}`,
    descriptionHtml: "<p>Gold &amp; pearls</p>",
    ...more,
    variants: more.variants ?? [{ sku: `NK-${n}`, price: "49.00", grams: 120, stock: 7, ...variant }],
  });
  const r = await two.importProduct(p.id);
  return { p, r, id: r.id! };
}

describe("products from Shopify", () => {
  it("a new product becomes a draft here, with photo, price and link, once", async () => {
    const photo = await sharp({ create: { width: 8, height: 8, channels: 3, background: "gold" } })
      .png()
      .toBuffer();
    w.providers.files.set("/cdn/a.png", { body: photo, type: "image/png" });
    const p = w.providers.addProduct({
      title: "Temple Choker",
      descriptionHtml: "<p>One</p><ul><li>Two &amp; a half</li></ul><script>x()</script>",
      media: [{ id: "gid://shopify/MediaImage/1", alt: "Front", image: { url: `${w.providers.url}/cdn/a.png` } }],
      variants: [{ sku: "TC-1", price: "80.00", compareAtPrice: "100.00", grams: 250, stock: 3 }],
    });
    await message("products/create", { id: number(p.id) });
    await message("products/create", { id: number(p.id) });
    const [link, ...rest] = await w.sql`select * from integration_mappings where external_id = ${p.id}`;
    expect(rest).toEqual([]);
    const row = await product(link!.internal_id);
    expect(row).toMatchObject({
      name: "Temple Choker",
      description: "One\n- Two & a half",
      brand: "",
      status: "draft",
      web_status: "draft",
      compliance_status: "pending",
    });
    const [v] = await variants(row.id);
    expect(v).toMatchObject({
      sku: "TC-1",
      price_minor: 10000,
      sale_price_minor: 8000,
      weight_g: 250,
      title: "Default",
    });
    expect(
      (
        await w.sql`select i.alt from documents d join product_images i on i.document_id = d.id where d.owner_id = ${row.id}`
      ).map((x) => x.alt),
    ).toEqual(["Front"]);
  });
  it("gift cards, archived products and other currencies stay out", async () => {
    expect((await fromShopify({ isGiftCard: true })).r).toMatchObject({ result: "skipped" });
    expect((await fromShopify({ status: "ARCHIVED" })).r).toMatchObject({ result: "skipped" });
    w.providers.currency = "CAD";
    await expect(fromShopify()).rejects.toThrow("CAD");
    w.providers.currency = "USD";
    w.providers.products.delete([...w.providers.products.keys()].at(-1)!);
  });
  it("a SKU we already have is linked, not made twice", async () => {
    const mine = await w.product(s, "SAME-1");
    const { r } = await fromShopify({ variants: [{ sku: "SAME-1", price: "10.00" }] });
    expect(r).toEqual({ id: mine.product_id, result: "linked" });
    expect((await fromShopify({ variants: [{ sku: "SAME-1", price: "10.00" }] })).r).toMatchObject({
      result: "skipped",
    });
    expect(await w.sql`select id from variants where sku like 'SAME-1%'`).toHaveLength(1);
  });
  it("options become variants, and a missing SKU gets one of ours", async () => {
    const opt = (value: string) => [{ name: "Finish", value }];
    const { id } = await fromShopify({
      variants: [
        { sku: "", price: "5.00", options: opt("Matte") },
        { sku: "bad sku!", price: "6.00", options: opt("Shiny") },
      ],
    });
    const rows = await variants(id);
    expect(rows.map((v) => v.title).sort()).toEqual(["Matte", "Shiny"]);
    expect(rows.every((v) => /^[A-Za-z0-9._-]{2,60}$/.test(v.sku))).toBe(true);
    expect(rows[0]!.attributes).toHaveProperty("Finish");
  });
  it("Shopify's stock is left alone until the first units are counted in here", async () => {
    const { p, id } = await fromShopify();
    const item = p.variants[0].inventoryItem.id,
      [v] = await variants(id);
    await costing.setPrice(w.boss, v!.id, { price_minor: 5500, reason: "" });
    await send();
    await jobs.runJob("inventory");
    await send();
    expect(w.providers.available.get(item)).toBe(7);
    expect(w.providers.products.get(p.id)!.variants[0].price).toBe("55.00");
    await add(v!.id, 4);
    await send();
    expect(w.providers.available.get(item)).toBe(4);
  });
  it("an edit here keeps the tags, options and formatted description that were made in Shopify", async () => {
    const { p, id } = await fromShopify({
      tags: ["bridal", "gold"],
      descriptionHtml: "<h2>Bridal</h2><p>With <b>bold</b> words</p>",
      variants: [{ sku: "KEEP-1", price: "9.00", options: [{ name: "Finish", value: "Matte" }] }],
    });
    await products.save(w.boss, id, { name: "Renamed here" });
    await send();
    const there = w.providers.products.get(p.id)!;
    expect(there).toMatchObject({
      title: "Renamed here",
      tags: ["bridal", "gold"],
      descriptionHtml: "<h2>Bridal</h2><p>With <b>bold</b> words</p>",
    });
    expect(there.variants[0].options).toEqual([{ name: "Finish", value: "Matte" }]);
  });
  it("the job brings in everything once and names what it left out", async () => {
    const before = w.providers.products.size;
    w.providers.addProduct({ title: "From the job", variants: [{ sku: "JOB-1", price: "3.00" }] });
    const first = await jobs.runJob("products");
    expect(first).toMatchObject({ created: 1, failed: 0 });
    expect(w.providers.products.size).toBe(before + 1);
    expect(await jobs.runJob("products")).toMatchObject({ created: 0, updated: 0, failed: 0 });
  });
});

describe("changes on both sides", () => {
  it("a change in Shopify arrives here, and our own publish does not come back as a change", async () => {
    const { p, id } = await fromShopify();
    Object.assign(p, { title: "New title", descriptionHtml: "<p>New words</p>" });
    Object.assign(p.variants[0], { price: "39.00", compareAtPrice: "49.00", grams: 130 });
    await message("products/update", { id: number(p.id) });
    expect(await product(id)).toMatchObject({ name: "New title", description: "New words" });
    expect((await variants(id))[0]).toMatchObject({ price_minor: 4900, sale_price_minor: 3900, weight_g: 130 });
    await products.save(w.boss, id, { name: "Ours" });
    await send();
    const calls = w.providers.writes.length;
    await message("products/update", { id: number(p.id) });
    await send();
    expect(w.providers.writes.length).toBe(calls);
    expect((await product(id)).name).toBe("Ours");
  });
  it("changed on both sides: ours stays, goes to Shopify, and the history says so", async () => {
    const { p, id } = await fromShopify();
    const [v] = await variants(id);
    await costing.setPrice(w.boss, v!.id, { price_minor: 6000, reason: "" });
    p.variants[0].price = "45.00";
    p.title = "Only there";
    await message("products/update", { id: number(p.id) });
    await send();
    expect((await variants(id))[0]!.price_minor).toBe(6000);
    expect((await product(id)).name).toBe("Only there");
    expect(w.providers.products.get(p.id)).toMatchObject({ title: "Only there" });
    expect(w.providers.products.get(p.id)!.variants[0].price).toBe("60.00");
    const [log] =
      await w.sql`select details from audit_events where action = 'product.changed_in_shopify' and entity_id = ${id}`;
    expect(log!.details).toMatchObject({ changed: ["name"], kept: [`price of ${v!.sku}`] });
  });
  it("a change in Shopify whose message got lost is not wiped out by the next publish", async () => {
    const { p, id } = await fromShopify();
    p.title = "Typed there, message lost";
    const [v] = await variants(id);
    await costing.setPrice(w.boss, v!.id, { price_minor: 7000, reason: "" });
    await send();
    expect((await product(id)).name).toBe("Typed there, message lost");
    expect(w.providers.products.get(p.id)!.title).toBe("Typed there, message lost");
  });
  it("a variant removed in Shopify is switched off, one added there appears", async () => {
    const { p, id } = await fromShopify({
      variants: [
        { sku: "V-A", price: "5.00", options: [{ name: "Size", value: "Small one" }] },
        { sku: "V-B", price: "6.00", options: [{ name: "Size", value: "Big one" }] },
      ],
    });
    const extra = w.providers.addProduct({ title: "x", variants: [{ sku: "V-C", price: "7.00" }] });
    w.providers.products.delete(extra.id);
    p.variants = [p.variants[0], { ...extra.variants[0], options: [{ name: "Size", value: "Huge one" }] }];
    await message("products/update", { id: number(p.id) });
    expect((await variants(id)).map((v) => [v.sku, v.active])).toEqual([
      ["V-A", true],
      ["V-B", false],
      ["V-C", true],
    ]);
  });
  it("deleted in Shopify: the product stays here without a link", async () => {
    const { p, id } = await fromShopify();
    w.providers.products.delete(p.id);
    await message("products/delete", { id: number(p.id) });
    expect((await product(id)).name).toContain("Necklace");
    await expect(two.pull(w.boss, id)).rejects.toThrow("not in Shopify");
  });
  it("only sales staff may ask for a product", async () => {
    const { id } = await fromShopify();
    const picker = await w.staff("picker@alankara.test", ["warehouse"]);
    await expect(two.pull(picker, id)).rejects.toThrow("role");
    expect(await two.pull(w.boss, id)).toMatchObject({ result: "unchanged" });
  });
});

describe("a product that customers see on our website", () => {
  const { ready, publish, boss } = shopTools(() => w);
  const gid = async (id: string) =>
    (await w.sql`select external_id from integration_mappings where entity = 'product' and internal_id = ${id}`)[0]!
      .external_id as string;
  it("a change in Shopify waits in the draft, and customers see it after Publish Changes", async () => {
    const p = await ready("Two way saree");
    await publish(p.id);
    await send();
    const there = w.providers.products.get(await gid(p.id))!;
    there.title = "Better name";
    await message("products/update", { id: number(there.id) });
    const live = async () =>
      (await w.sql`select data ->> 'name' as name from publications where entity_id = ${p.id} and live`)[0]!.name;
    expect((await product(p.id)).name).toBe("Better name");
    expect(await live()).toBe("Two way saree");
    await boss("POST", `/products/${p.id}/publish-changes`, { note: "" });
    await send();
    expect(await live()).toBe("Better name");
    expect(w.providers.products.get(there.id)!.title).toBe("Better name");
  });
  it("taken off in Shopify, it leaves the website too and is not switched on again by us", async () => {
    const p = await ready("Gone saree");
    await publish(p.id);
    await send();
    const there = w.providers.products.get(await gid(p.id))!;
    there.status = "ARCHIVED";
    await message("products/update", { id: number(there.id) });
    await send();
    expect((await product(p.id)).web_status).toBe("unpublished");
    expect(w.providers.products.get(there.id)!.status).toBe("ARCHIVED");
    await publish(p.id);
    await send();
    expect(w.providers.products.get(there.id)!.status).toBe("ACTIVE");
  });
});

/** A paid order for a stocked product that is live in Shopify. */
async function sold(quantity: number, onShelf = 10) {
  const v = await w.product(s, `TW-${++n}`);
  await add(v.id, onShelf);
  await costing.setPrice(w.boss, v.id, { price_minor: 2000, reason: "" });
  await w.sql`update products set compliance_status = 'cleared', status = 'active' where id = ${v.product_id}`;
  await shopify.requestPublish(w.boss, v.product_id);
  await send();
  const [m] =
    await w.sql`select external_id from integration_mappings where entity = 'variant' and internal_id = ${v.id}`;
  const o = w.providers.placeOrder({ variantId: m!.external_id, sku: v.sku, quantity, unit: 2000 });
  const { id } = await shopify.importOrder(o.id);
  return { v, o, id };
}
const order = async (id: string) => (await w.sql`select * from orders where id = ${id}`)[0]!;
const parcels = (id: string) => w.sql`select * from fulfillments where order_id = ${id} order by number`;
const onHand = async (v: { id: string }) =>
  (await w.sql`select on_hand, reserved from variant_stock where variant_id = ${v.id}`)[0];

describe("parcels sent from Shopify", () => {
  it("take the units off the shelf once and mark the order as shipped", async () => {
    const { v, o, id } = await sold(3);
    const writes = w.providers.writes.length;
    w.providers.shipThere(o, 2, "9400");
    await message("fulfillments/create", { id: 1, order_id: number(o.id) });
    await message("orders/updated", { id: number(o.id) });
    expect(await order(id)).toMatchObject({ status: "shipped", fulfillment_status: "partial" });
    expect(await onHand(v)).toEqual({ on_hand: 8, reserved: 1 });
    w.providers.shipThere(o, 1, "9401", { deliveredAt: new Date().toISOString() });
    o.fulfillments[0].deliveredAt = new Date().toISOString();
    await message("fulfillments/update", { id: 1, order_id: number(o.id) });
    expect(await order(id)).toMatchObject({ status: "delivered", fulfillment_status: "fulfilled" });
    expect(await onHand(v)).toEqual({ on_hand: 7, reserved: 0 });
    expect(await parcels(id)).toHaveLength(2);
    await send();
    expect(w.providers.writes.slice(writes).filter((x) => /Fulfill|Delivered/.test(x.name))).toEqual([]);
  });
  it("our own parcel is recognised when Shopify's message overtakes the answer", async () => {
    const { v, o, id } = await sold(1);
    await orders.step(w.boss, id, "picking", "");
    await orders.step(w.boss, id, "packing", "");
    const [l] = await w.sql`select id from order_lines where order_id = ${id}`;
    const f = await orders.pack(w.boss, id, { lines: [{ order_line_id: l!.id, quantity: 1 }] });
    await orders.ship(w.boss, f.id, {
      carrier: "UPS",
      tracking_number: "1ZX",
      tracking_url: "",
      shipping_cost_minor: 0,
    });
    w.providers.shipThere(o, 1, "1ZX");
    await message("orders/updated", { id: number(o.id) });
    await send();
    expect(await parcels(id)).toHaveLength(1);
    expect(o.fulfillments).toHaveLength(1);
    expect(await onHand(v)).toEqual({ on_hand: 9, reserved: 0 });
  });
  it("units packed here and sent from Shopify are one parcel", async () => {
    const { v, o, id } = await sold(2);
    await orders.step(w.boss, id, "picking", "");
    await orders.step(w.boss, id, "packing", "");
    const [l] = await w.sql`select id from order_lines where order_id = ${id}`;
    await orders.pack(w.boss, id, { lines: [{ order_line_id: l!.id, quantity: 2 }] });
    w.providers.shipThere(o, 2, "PACKED");
    await message("orders/updated", { id: number(o.id) });
    expect((await parcels(id)).map((p) => [p.status, p.tracking_number])).toEqual([["shipped", "PACKED"]]);
    expect(await onHand(v)).toEqual({ on_hand: 8, reserved: 0 });
  });
  it("more than the shelf holds is flagged and invents no stock, then goes through after a correction", async () => {
    const { v, o, id } = await sold(3, 1);
    w.providers.shipThere(o, 3, "SHORT");
    await shopify.importOrder(o.id);
    expect((await order(id)).fulfillment_status).toBe("unfulfilled");
    expect(await onHand(v)).toEqual({ on_hand: 1, reserved: 1 });
    await add(v.id, 2);
    await shopify.importOrder(o.id);
    expect(await order(id)).toMatchObject({ status: "shipped", fulfillment_status: "fulfilled", exception: "" });
    expect(await onHand(v)).toEqual({ on_hand: 0, reserved: 0 });
  });
});

describe("returns on both sides", () => {
  const shipped = async () => {
    const x = await sold(2);
    w.providers.shipThere(x.o, 2, `R-${++n}`);
    await shopify.importOrder(x.o.id);
    return x;
  };
  const returns = (id: string) => w.sql`select * from customer_returns where order_id = ${id} order by number`;
  it("asked in Shopify, approved here", async () => {
    const { o, id } = await shipped();
    const there = w.providers.returnThere(o, 1);
    await message("returns/request", { id: 5, order: { id: number(o.id) } });
    const [r] = await returns(id);
    expect(r!.status).toBe("requested");
    await orders.moveReturn(w.boss, r!.id, "approved");
    await send();
    expect(there.status).toBe("OPEN");
    await shopify.importOrder(o.id);
    expect((await returns(id)).map((x) => x.status)).toEqual(["approved"]);
  });
  it("asked in Shopify and decided there", async () => {
    const { o, id } = await shipped();
    const a = w.providers.returnThere(o, 1);
    await shopify.importOrder(o.id);
    a.status = "DECLINED";
    w.providers.touch(o);
    await message("returns/decline", { id: 5, order: { id: number(o.id) } });
    expect((await returns(id)).map((x) => x.status)).toEqual(["rejected"]);
    expect((await order(id)).return_status).toBe("none");
  });
  it("opened here: made once in Shopify after approval, then closed with the refund", async () => {
    const { o, id } = await shipped();
    const [l] = await w.sql`select id from order_lines where order_id = ${id}`;
    const r = await orders.requestReturn(w.boss, id, {
      reason: "broken",
      lines: [{ order_line_id: l!.id, quantity: 1 }],
    });
    await send();
    expect(o.returns.nodes).toEqual([]);
    await orders.moveReturn(w.boss, r.id, "approved");
    // Shopify's message comes before our own record of the answer.
    w.providers.returnThere(o, 1, "OPEN", `broken (${r.number})`);
    await shopify.importOrder(o.id);
    await send();
    expect(o.returns.nodes).toHaveLength(1);
    expect(await returns(id)).toHaveLength(1);
    await orders.moveReturn(w.boss, r.id, "received");
    const [rl] = await w.sql`select id from customer_return_lines where return_id = ${r.id}`;
    await orders.inspectReturn(w.boss, r.id, { bin_id: w.bin, lines: [{ line_id: rl!.id, restocked: 1, damaged: 0 }] });
    await orders.requestRefund(w.boss, id, {
      idempotency_key: crypto.randomUUID(),
      amount_minor: 2000,
      reason: "broken",
      return_id: r.id,
    });
    await send();
    expect(o.returns.nodes[0].status).toBe("CLOSED");
    expect((await returns(id))[0]!.status).toBe("refunded");
  });
});

it("descriptions lose their tags and nothing else", () => {
  expect(plainText("<p>A &#39;b&#39; &lt;c&gt;</p>\n<p>D<br>E &unknown; &#x20B9;5</p>")).toBe(
    "A 'b' <c>\nD\nE &unknown; ₹5",
  );
});
