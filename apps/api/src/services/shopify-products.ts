import { shopify } from "@/integrations/shopify";
import { putFile } from "@/integrations/supabase-admin";
import { ProviderError, type ChannelProduct } from "@/integrations/types";
import * as base from "@/repositories/base";
import * as catalog from "@/repositories/catalog";
import * as integration from "@/repositories/integration";
import { read, write, type Tx } from "@/repositories/db";
import { SYSTEM, type Actor } from "@alankara/shared/types/actor";
import { choiceLabel } from "@alankara/shared/utilities/fields";
import { conflict } from "@/utilities/errors";
import { audit, requireRole } from "./common";
import { recordPrice, resync } from "./costing";
import { codeOf, createIn, freeSku, siteName } from "./products";
import { unpublish } from "./publishing";
import { priceNow } from "./site-search";

/**
 * Shopify to Alankara, for products. Each link remembers what Shopify said last time, so a change can be told from an
 * echo of our own, and three rules follow:
 * - changed there only: it is taken over here. On a published product it waits in the draft for Publish Changes;
 * - changed here only: nothing to do, the next publish sends it;
 * - changed on both sides: ours stays, and the history says so.
 */
type Theirs = ChannelProduct["variants"][number];
type SeenVariant = { price: number; compareAt: number | null; weight: number; barcode: string };
export type Seen = {
  title: string;
  description: string;
  brand: string;
  status: string;
  variants: Record<string, SeenVariant>;
};
export type Pulled = {
  id: string | null;
  result: "created" | "linked" | "updated" | "unchanged" | "skipped";
  note?: string;
};
const seenVariant = (v: Theirs): SeenVariant => ({
  price: v.price,
  compareAt: v.compareAt,
  weight: v.weightGrams,
  barcode: v.barcode,
});
export const seenOf = (p: ChannelProduct): Seen => ({
  title: p.title,
  description: p.description,
  brand: p.brand,
  status: p.status,
  variants: Object.fromEntries(p.variants.map((v) => [v.externalId, seenVariant(v)])),
});
const link = (tx: Tx, entity: string, match: { internal_id?: string; external_id?: string }) =>
  base.find(tx, "integration_mappings", { provider: "shopify", entity, ...match });
export const tidy = (text: string) =>
  text
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
/** "take" when only Shopify changed, "keep" when both did. An empty field here is not an opinion. */
const judge = <T>(seen: T, theirs: T, ours: T): "same" | "take" | "keep" =>
  theirs === seen || theirs === ours ? "same" : ours === seen || ours === "" || ours === null ? "take" : "keep";

/** Shopify's option names and words, turned into our own choices where we have them. */
async function attributesOf(tx: Tx, options: Record<string, string>) {
  const fields = (await catalog.fields(tx, "product")).filter((f) => f.makes_variants && f.kind === "choice"),
    same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const attributes: Record<string, string> = {};
  for (const [name, word] of Object.entries(options)) {
    const f = fields.find((x) => same(x.label, name) || same(x.key, name)),
      choice = f?.choices.find((c) => same(choiceLabel(f, c.value), word) || same(c.value, word));
    attributes[f && choice ? f.key : name] = choice?.value ?? word;
  }
  return attributes;
}
const SKU = /^[A-Za-z0-9._-]{2,60}$/;
async function linkVariant(tx: Tx, variantId: string, v: Theirs) {
  await integration.saveMapping(tx, "shopify", "variant", variantId, v.externalId);
  // Shopify's stock stays as it is until the first units are counted in here. See pushInventory.
  await integration.saveMapping(tx, "shopify", "inventory_item", variantId, v.inventoryItemId, { imported: true });
}
async function addVariant(tx: Tx, product: base.Row<"products">, v: Theirs) {
  const wanted = SKU.test(v.sku) ? v.sku : await codeOf(tx, product),
    words = Object.values(v.options).join(" / ") || "Default",
    taken = await base.find(tx, "variants", { product_id: product.id, title: words });
  const sale = v.compareAt !== null && v.compareAt > v.price && v.price > 0;
  const row = await base.insert(tx, "variants", {
    product_id: product.id,
    sku: await freeSku(tx, wanted),
    title: taken ? `${words} (${v.externalId.split("/").pop()})` : words,
    attributes: await attributesOf(tx, v.options),
    barcode: v.barcode && !(await base.find(tx, "variants", { barcode: v.barcode })) ? v.barcode : null,
    weight_g: v.weightGrams,
    sale_price_minor: sale ? v.price : null,
  });
  const price = sale ? v.compareAt! : v.price;
  if (price > 0) await recordPrice(tx, SYSTEM, row, { price_minor: price, reason: "Brought in from Shopify" });
  await linkVariant(tx, row.id, v);
}
/** The category whose name Shopify uses as product type, when there is exactly that one. */
async function categoryFor(tx: Tx, type: string) {
  const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!plain(type)) return null;
  const found = (await base.list(tx, "categories")).filter((c) => c.active && plain(c.name) === plain(type));
  return found.length === 1 ? found[0]!.id : null;
}

async function firstTime(tx: Tx, theirs: ChannelProduct): Promise<Pulled> {
  if (theirs.giftCard) return { id: null, result: "skipped", note: "Gift cards stay in Shopify." };
  if (theirs.status !== "ACTIVE") return { id: null, result: "skipped", note: "It is not active in Shopify." };
  // The same SKU is the same product, so nothing is made twice.
  const bySku = new Map<string, base.Row<"variants">>();
  for (const v of theirs.variants) {
    const mine = v.sku ? await base.find(tx, "variants", { sku: v.sku }) : null;
    if (mine) bySku.set(v.externalId, mine);
  }
  const owners = [...new Set([...bySku.values()].map((v) => v.product_id))];
  if (owners.length > 1)
    return { id: null, result: "skipped", note: "Its SKUs belong to different products in Alankara." };
  if (owners[0] && (await link(tx, "product", { internal_id: owners[0] })))
    return { id: owners[0], result: "skipped", note: "Another Shopify product already has this SKU." };
  const mine = owners[0]
    ? await base.lock(tx, "products", owners[0], "Product")
    : await createIn(tx, SYSTEM, {
        name: theirs.title.slice(0, 200),
        category_id: await categoryFor(tx, theirs.type),
      });
  await integration.saveMapping(tx, "shopify", "product", mine.id, theirs.externalId, {
    seen: seenOf(theirs),
    ...(owners[0] ? {} : { photos: "waiting", made_there: true }),
  });
  if (!owners[0]) {
    const first = theirs.variants[0];
    await base.update(tx, "products", mine.id, {
      description: theirs.description,
      brand: theirs.brand,
      ...(first?.origin && { origin_country: first.origin }),
      ...(first?.hsCode && { hs_code: first.hsCode }),
    });
  }
  for (const v of theirs.variants) {
    const known = bySku.get(v.externalId);
    if (known) await linkVariant(tx, known.id, v);
    else await addVariant(tx, mine, v);
  }
  await audit(tx, SYSTEM, owners[0] ? "product.linked_to_shopify" : "product.imported", "product", mine.id, {
    shopify_product: theirs.externalId,
    name: theirs.title,
  });
  return { id: mine.id, result: owners[0] ? "linked" : "created" };
}

async function update(tx: Tx, known: base.Row<"integration_mappings">, theirs: ChannelProduct, quiet: boolean) {
  const id = known.internal_id,
    seen = (known.data as { seen?: Seen }).seen,
    remember = () => integration.saveMapping(tx, "shopify", "product", id, theirs.externalId, { seen: seenOf(theirs) });
  if (!seen) {
    await remember();
    return { id, result: "unchanged" as const, takenOff: false };
  }
  const p = await base.lock(tx, "products", id, "Product"),
    live = await catalog.live(tx, "product", id),
    changed: string[] = [],
    kept: string[] = [];
  const settle = (name: string, verdict: ReturnType<typeof judge>) => {
    if (verdict === "take") changed.push(name);
    if (verdict === "keep") kept.push(name);
    return verdict === "take";
  };
  const values: Parameters<typeof base.update<"products">>[3] = {};
  if (theirs.title && settle("name", judge(seen.title, theirs.title, live ? siteName(p) : p.name)))
    values[live && p.display_name ? "display_name" : "name"] = theirs.title.slice(0, 200);
  if (settle("description", judge(seen.description, theirs.description, tidy(p.description))))
    values.description = theirs.description;
  if (settle("brand", judge(seen.brand, theirs.brand, p.brand))) values.brand = theirs.brand;
  if (Object.keys(values).length) await base.update(tx, "products", id, values);

  for (const v of theirs.variants) {
    const l = await link(tx, "variant", { external_id: v.externalId }),
      before = seen.variants[v.externalId];
    if (!l) {
      const same = v.sku ? await base.find(tx, "variants", { sku: v.sku, product_id: id }) : null;
      if (same) await linkVariant(tx, same.id, v);
      else await addVariant(tx, p, v);
      changed.push(`variant ${v.sku || Object.values(v.options).join(" / ")}`);
      continue;
    }
    if (!before) continue;
    const mine = await base.lock(tx, "variants", l.internal_id, "Variant"),
      now = priceNow(mine),
      money = (price: number | null, was: number | null) => `${price}/${was !== null && was > (price ?? 0) ? was : ""}`;
    const verdict = judge(
      money(before.price, before.compareAt),
      money(v.price, v.compareAt),
      now.price === null ? "" : money(now.price, now.was),
    );
    if (v.price > 0 && settle(`price of ${mine.sku}`, verdict)) {
      const sale = v.compareAt !== null && v.compareAt > v.price,
        price = sale ? v.compareAt! : v.price;
      // A sale planned for later is left alone. One that runs now follows Shopify.
      if (sale || now.was !== null)
        await base.update(tx, "variants", mine.id, {
          sale_price_minor: sale ? v.price : null,
          sale_from: null,
          sale_to: null,
        });
      if (price !== mine.price_minor)
        await recordPrice(tx, SYSTEM, mine, { price_minor: price, reason: "Changed in Shopify" });
    }
    if (settle(`weight of ${mine.sku}`, judge(before.weight, v.weightGrams, mine.weight_g)))
      await base.update(tx, "variants", mine.id, { weight_g: v.weightGrams });
    if (settle(`barcode of ${mine.sku}`, judge(before.barcode, v.barcode, mine.barcode ?? "")))
      if (!v.barcode || !(await base.find(tx, "variants", { barcode: v.barcode })))
        await base.update(tx, "variants", mine.id, { barcode: v.barcode || null });
  }
  // A variant that was there last time and is gone now was removed by someone in Shopify.
  for (const gone of Object.keys(seen.variants).filter((x) => !theirs.variants.some((v) => v.externalId === x))) {
    const l = await link(tx, "variant", { external_id: gone });
    if (!l) continue;
    const v = await base.update(tx, "variants", l.internal_id, { active: false });
    await integration.dropVariantMappings(tx, "shopify", l.internal_id);
    changed.push(`variant ${v.sku} switched off`);
  }
  if (changed.length) await base.update(tx, "products", id, { updated_at: new Date() });
  if (changed.length || kept.length)
    await audit(tx, SYSTEM, "product.changed_in_shopify", "product", id, { changed, kept, waits_in_draft: !!live });
  await remember();
  if (kept.length && !quiet) await resync(tx, id);
  const takenOff = theirs.status !== "ACTIVE" && seen.status === "ACTIVE" && p.web_status === "published";
  return { id, result: changed.length ? ("updated" as const) : ("unchanged" as const), takenOff };
}

/** Photos are fetched outside the transaction, once, for a product that was made from Shopify's. */
async function bringPhotos(productId: string, theirs: ChannelProduct) {
  const files: { path: string; mime: string; size: number; alt: string }[] = [];
  for (const image of theirs.images) {
    const photo = await shopify.photo(image.url);
    if (!photo) continue;
    const path = `internal/${crypto.randomUUID()}.${photo.mime.split("/")[1]!.replace("jpeg", "jpg")}`;
    await putFile(path, photo.body, photo.mime);
    files.push({ path, mime: photo.mime, size: photo.body.length, alt: image.alt });
  }
  await write(SYSTEM, async (tx) => {
    await base.advisoryLock(tx, `shopify-product:${theirs.externalId}`);
    const known = await link(tx, "product", { internal_id: productId });
    if (!known || (known.data as { photos?: string }).photos !== "waiting") return;
    for (const [sort, f] of files.entries()) {
      const doc = await base.insert(tx, "documents", {
        owner_type: "product",
        owner_id: productId,
        kind: "photo",
        filename: `shopify-${sort + 1}.${f.path.split(".").pop()}`,
        mime: f.mime,
        size_bytes: f.size,
        path: f.path,
        uploaded: true,
        sort,
      });
      await catalog.savePhoto(tx, {
        product_id: productId,
        document_id: doc.id,
        sort,
        alt: f.alt.slice(0, 300),
        variant_id: null,
      });
    }
    // Shopify has these pictures already, so publishing does not send them back.
    const images = (await catalog.photos(tx, productId)).map((i) => i.document_id).join(",");
    await integration.saveMapping(tx, "shopify", "product", productId, theirs.externalId, { photos: "done", images });
  });
}

/** Forgets the link after the product was deleted in Shopify. The product here stays. */
export const forgetProduct = (externalId: string) =>
  write(SYSTEM, async (tx) => {
    const m = await link(tx, "product", { external_id: externalId });
    if (!m) return;
    await integration.dropMappings(tx, "shopify", m.internal_id);
    await audit(tx, SYSTEM, "product.removed_in_shopify", "product", m.internal_id);
  });

/** Brings one product in line with what Shopify says now. Safe to repeat. `quiet` is for a publish that follows. */
export async function importProduct(externalId: string, quiet = false): Promise<Pulled> {
  const theirs = await shopify.getProduct(externalId);
  if (!theirs) {
    await forgetProduct(externalId);
    return { id: null, result: "skipped", note: "It no longer exists in Shopify." };
  }
  const done = await write(SYSTEM, async (tx) => {
    await base.advisoryLock(tx, `shopify-product:${externalId}`);
    const known = await link(tx, "product", { external_id: externalId });
    if (known) return update(tx, known, theirs, quiet);
    if (theirs.currency !== "USD")
      throw new ProviderError(`Shopify's prices are in ${theirs.currency}. Alankara sells in USD.`, false);
    return { ...(await firstTime(tx, theirs)), takenOff: false };
  });
  const { takenOff, ...result } = done;
  if (!result.id || result.result === "skipped") return result;
  const waiting = await read(SYSTEM, (tx) => link(tx, "product", { internal_id: result.id! }));
  if ((waiting?.data as { photos?: string })?.photos === "waiting") await bringPhotos(result.id, theirs);
  // Customers could no longer pay for it, so the website does not offer it either. Putting it back is a person's choice.
  if (takenOff) await unpublish(SYSTEM, result.id, "Taken off in Shopify");
  return result;
}
/** Asks Shopify about one product now, for someone who does not want to wait for the message. */
export async function pull(actor: Actor, productId: string) {
  requireRole(actor, "sales");
  const known = await read(actor, (tx) => link(tx, "product", { internal_id: productId }));
  if (!known) throw conflict("This product is not in Shopify yet.");
  return importProduct(known.external_id);
}
const BUDGET = 200_000;
/**
 * Every product the first time, afterwards those that changed since the last good run. A product that fails is named and
 * does not stop the others. When time runs out the rest is counted, and the next run goes on from there.
 */
export async function importProducts() {
  const started = Date.now(),
    last = await read(SYSTEM, (tx) => integration.lastGoodRun(tx, "shopify", "products")),
    ids = await shopify.productsUpdatedSince(last && new Date(last.getTime() - 3600_000).toISOString());
  // New ones first, so a long first import moves on with every run.
  const known = await read(SYSTEM, (tx) => integration.linked(tx, "shopify", "product"));
  ids.sort((a, b) => Number(known.has(a)) - Number(known.has(b)));
  const count = { checked: 0, created: 0, linked: 0, updated: 0, unchanged: 0, skipped: 0 },
    problems: string[] = [];
  for (const id of ids) {
    if (Date.now() - started > BUDGET) break;
    count.checked++;
    try {
      const r = await importProduct(id);
      count[r.result]++;
      if (r.note) problems.push(`${id.split("/").pop()}: ${r.note}`);
    } catch (e) {
      if (e instanceof ProviderError && e.retryable) throw e;
      problems.push(`${id.split("/").pop()}: ${e instanceof Error ? e.message.slice(0, 200) : "Unknown error"}`);
    }
  }
  const left = ids.length - count.checked,
    failed = count.checked - count.created - count.linked - count.updated - count.unchanged - count.skipped;
  return { ...count, failed, ...(left && { left }), ...(problems.length && { problems: problems.slice(0, 50) }) };
}
