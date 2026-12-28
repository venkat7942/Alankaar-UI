import { quote, upload as uploadStart } from "@alankara/shared/dto/responses";
import { route } from "@/middleware/router";
import * as admin from "@/services/admin";
import * as costing from "@/services/costing";
import * as counts from "@/services/counts";
import { labels } from "@/services/papers";
import { invalid } from "@/utilities/errors";
import { pdf } from "./respond";
import * as inventory from "@/services/inventory";
import * as shopify from "@/services/shopify";
import { pull } from "@/services/shopify-products";
import * as v from "@/validators/admin";
import { z } from "zod";

const f = { flush: true };
const upload = v.upload.extend({ owner_type: z.enum(admin.OWNER_TYPES) });
const list = [
  route("POST", "/products", ["sales", "procurement"], "Add a product.", v.product, (c) =>
    admin.saveProduct(c.actor, null, c.body),
  ),
  route(
    "PUT",
    "/products/:id",
    ["sales", "procurement"],
    "Edit a product. Compliance needs the procurement role.",
    v.product,
    (c) => admin.saveProduct(c.actor, c.params.id!, c.body),
    f,
  ),
  route("POST", "/products/:id/variants", ["sales", "procurement", "warehouse"], "Add a variant.", v.variant, (c) =>
    admin.saveVariant(c.actor, c.params.id!, null, c.body),
  ),
  route(
    "PUT",
    "/products/:id/variants/:variant_id",
    ["sales", "procurement", "warehouse"],
    "Edit a variant.",
    v.variant,
    (c) => admin.saveVariant(c.actor, c.params.id!, c.params.variant_id!, c.body),
  ),
  route(
    "POST",
    "/products/:id/publish",
    ["sales"],
    "Queue the product for Shopify.",
    null,
    (c) => shopify.requestPublish(c.actor, c.params.id!),
    f,
  ),
  route(
    "POST",
    "/products/:id/pull",
    ["sales"],
    "Bring in what was changed on this product in Shopify, now.",
    null,
    (c) => pull(c.actor, c.params.id!),
    {
      flush: true,
      response: z.object({ id: z.string().nullable(), result: z.string(), note: z.string().optional() }),
    },
  ),
  route(
    "POST",
    "/variants/:id/pricing",
    ["sales", "finance", "auditor"],
    "Work out margins and a suggested price. Saves nothing.",
    v.pricing,
    (c) => costing.quotePrice(c.actor, c.params.id!, c.body),
    { response: quote },
  ),
  route(
    "PUT",
    "/variants/:id/price",
    ["sales"],
    "Set the selling price and keep a snapshot of its cost.",
    v.price,
    (c) => costing.setPrice(c.actor, c.params.id!, c.body),
    f,
  ),
  route(
    "POST",
    "/inventory/adjustments",
    ["warehouse"],
    "Correct a count or write off stock.",
    v.adjustment,
    (c) => inventory.adjust(c.actor, c.body),
    f,
  ),
  route(
    "POST",
    "/inventory/transfers",
    ["warehouse"],
    "Move stock between bins or warehouses.",
    v.transfer,
    (c) => inventory.transfer(c.actor, c.body),
    f,
  ),
  route("POST", "/stock-counts", ["warehouse"], "Start counting one shelf.", v.countStart, (c) =>
    counts.start(c.actor, c.body),
  ),
  route("PUT", "/stock-counts/:id/lines", ["warehouse"], "Keep the numbers you counted.", v.countLines, (c) =>
    counts.save(c.actor, c.params.id!, c.body.lines),
  ),
  route(
    "POST",
    "/stock-counts/:id/found",
    ["warehouse"],
    "Add a product that was on the shelf but not on the list.",
    v.countFound,
    (c) => counts.save(c.actor, c.params.id!, [c.body]),
  ),
  route(
    "POST",
    "/stock-counts/:id/post",
    ["warehouse"],
    "Finish the count. Every difference changes the stock, once.",
    null,
    (c) => counts.post(c.actor, c.params.id!),
    f,
  ),
  route("POST", "/stock-counts/:id/cancel", ["warehouse"], "Stop a count without changing anything.", null, (c) =>
    counts.cancel(c.actor, c.params.id!),
  ),
  route(
    "GET",
    "/inventory/labels",
    "staff",
    "Barcode labels as PDF. Give variant and copies, or shipment for every good piece, or warehouse for its shelves.",
    null,
    async (c) => {
      const ask = v.labels.safeParse(Object.fromEntries(c.query));
      if (!ask.success) throw invalid("Choose a product, a shipment or a warehouse, and 1 to 500 copies.");
      return pdf(await labels(c.actor, ask.data));
    },
    { file: true },
  ),
  route(
    "POST",
    "/documents",
    "signed_in",
    "Start a file upload. Returns a one-time upload address.",
    upload,
    (c) => admin.startUpload(c.actor, c.body),
    { response: uploadStart },
  ),
  route("POST", "/documents/:id/complete", "signed_in", "Confirm the file arrived.", null, (c) =>
    admin.finishUpload(c.actor, c.params.id!),
  ),
  route(
    "GET",
    "/documents/:id",
    "signed_in",
    "Open a document through a link that lasts ten minutes.",
    null,
    async (c) =>
      new Response(null, {
        status: 302,
        headers: { Location: await admin.openDocument(c.actor, c.params.id!), "Cache-Control": "no-store" },
      }),
    { file: true },
  ),
  route("DELETE", "/documents/:id", "signed_in", "Delete a document you uploaded.", null, (c) =>
    admin.deleteDocument(c.actor, c.params.id!),
  ),
];
export default list;
