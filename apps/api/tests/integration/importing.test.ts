import { PDFDocument } from "pdf-lib";
import { afterAll, beforeAll, expect, it } from "vitest";
import * as admin from "@/services/admin";
import * as costing from "@/services/costing";
import * as counts from "@/services/counts";
import * as duty from "@/services/duty";
import * as papers from "@/services/papers";
import * as reads from "@/services/reads";
import { receive } from "@/services/receiving";
import * as shipments from "@/services/shipments";
import * as inventory from "@/services/inventory";
import * as av from "@/validators/admin";
import * as pv from "@/validators/purchasing";
import type { Actor } from "@alankara/shared/types/actor";
import { IMPORT_CHECK_KEYS } from "@alankara/shared/utilities/importing";
import { world } from "../support/setup";

let w: Awaited<ReturnType<typeof world>>, supplier: Actor, other: Actor;
let ring: { id: string; product_id: string; sku: string }, saree: typeof ring, shipment: string;
beforeAll(async () => {
  w = await world("alankara_importing");
  supplier = await w.supplier("ravi@example.test");
  other = await w.supplier("mina@example.test", "Other maker");
  ring = await w.product(supplier, "RING-1", 50_000);
  saree = await w.product(supplier, "SAREE-1", 100_000);
  await w.sql`update products set hs_code = '7117.19.9000' where id = ${ring.product_id}`;
  shipment = (
    await w.delivered(supplier, [
      { variant_id: ring.id, quantity: 60, unit_cost_minor: 50_000 },
      { variant_id: saree.id, quantity: 40, unit_cost_minor: 100_000 },
    ])
  ).shipment.id;
});
afterAll(() => w.stop());
const onHand = async (v: string) =>
  (await w.sql`select on_hand from variant_stock where variant_id = ${v}`)[0]?.on_hand as number;

it("goods are not cleared before every point is checked", async () => {
  await expect(async () =>
    shipments.reviewCompliance(w.boss, shipment, {
      status: "cleared",
      notes: "",
      checks: IMPORT_CHECK_KEYS.filter((k) => k !== "children"),
    }),
  ).rejects.toThrow("children of 12 and under");
  await shipments.reviewCompliance(w.boss, shipment, {
    status: "cleared",
    notes: "ok",
    checks: [...IMPORT_CHECK_KEYS],
  });
  expect((await reads.shipment(w.boss, shipment)).compliance?.checks).toEqual(IMPORT_CHECK_KEYS);
});
it("the supplier prints the papers of its own shipment only", async () => {
  for (const make of [papers.commercialInvoicePdf, papers.packingListPdf]) {
    const file = await make(supplier, shipment);
    expect((await PDFDocument.load(file.bytes)).getPageCount()).toBe(1);
    await expect(make(other, shipment)).rejects.toThrow("not found");
  }
});
it("duty is counted from the broker's rate, and an unknown code says so", async () => {
  const rate = (code: string, bp: number) =>
    duty.saveDutyRate(w.boss, av.dutyRate.parse({ hs_code: code, duty_bp: bp, confirmed_on: "2026-02-01" }));
  await expect(async () =>
    duty.saveDutyRate(supplier, { hs_code: "7117", duty_bp: 0, note: "", confirmed_on: "2026-02-01" }),
  ).rejects.toThrow();
  await rate("7117", 1100);
  await rate("7117.19", 2000);
  await rate("7117.19", 2100);
  const d = (await reads.shipment(w.boss, shipment)).duty;
  // 60 rings x 500 INR x 0.012 = 360.00 USD, of which 21%.
  expect(d.lines.find((l) => l.description.includes("RING"))).toMatchObject({
    value_minor: 36_000,
    duty_bp: 2100,
    duty_minor: 7560,
  });
  expect(d.lines.find((l) => l.description.includes("SAREE"))).toMatchObject({ duty_bp: null, duty_minor: 0 });
  expect(d.total_minor).toBe(7560);
});
it("an estimate counts the expected duty; the final cost needs the real bill", async () => {
  const lines =
    await w.sql`select l.id, p.variant_id from shipment_lines l join po_lines p on p.id = l.po_line_id where l.shipment_id = ${shipment}`;
  const of = (v: string) => lines.find((l) => l.variant_id === v)!.id as string;
  await receive(
    w.boss,
    shipment,
    pv.receipt.parse({
      idempotency_key: "count-in-1",
      lines: [
        { shipment_line_id: of(ring.id), bin_id: w.bin, accepted: 57, damaged: 2, missing: 1 },
        { shipment_line_id: of(saree.id), bin_id: w.bin, accepted: 39, damaged: 1 },
      ],
    }),
  );
  const guess = await costing.runLandedCost(w.boss, shipment, { finalize: false, absorb_losses: false });
  expect(guess.lines.find((l) => l.variant_id === ring.id)!.allocated).toEqual({ expected_duty: 7560 });
  expect(guess.lines.find((l) => l.variant_id === saree.id)!.expenses_minor).toBe(0);
  const books = await w.sql`select 1 from financial_events where type = 'customs.recorded'`;
  expect(books.length).toBe(0);
  await expect(costing.runLandedCost(w.boss, shipment, { finalize: true, absorb_losses: false })).rejects.toThrow(
    "customs cost first",
  );
  await shipments.addCost(
    w.boss,
    shipment,
    pv.cost.parse({ type: "customs", amount_minor: 8000, cost_date: "2026-02-10", allocation: "value" }),
  );
  const final = await costing.runLandedCost(w.boss, shipment, { finalize: true, absorb_losses: false });
  expect(final.expenses_minor).toBe(8000);
});
it("labels: one for each good piece, and one for each shelf", async () => {
  const pages = async (p: Promise<{ bytes: Uint8Array }>) => (await PDFDocument.load((await p).bytes)).getPageCount();
  expect(await pages(papers.labels(w.boss, { shipment, copies: 1 }))).toBe(96);
  expect(await pages(papers.labels(w.boss, { variant: ring.id, copies: 3 }))).toBe(3);
  expect(await pages(papers.labels(w.boss, { warehouse: w.warehouse.id, copies: 1 }))).toBe(1);
  await expect(papers.labels(supplier, { variant: ring.id, copies: 1 })).rejects.toThrow();
  // The label of a shelf finds what lies on it.
  expect((await reads.stock(w.boss, { search: "PHX MAIN" })).rows).toHaveLength(2);
});
it("a count changes the stock once, and only by the difference", async () => {
  const c = await counts.start(w.boss, { bin_id: w.bin, note: "" });
  await expect(counts.start(w.boss, { bin_id: w.bin, note: "" })).rejects.toThrow("already counts");
  await counts.save(w.boss, c.id, [
    { variant_id: ring.id, counted: 55 },
    { variant_id: saree.id, counted: null },
  ]);
  await expect(counts.post(w.boss, c.id)).rejects.toThrow("Not counted yet: SAREE-1");
  await counts.save(w.boss, c.id, [{ variant_id: saree.id, counted: 40 }]);
  // Something leaves the shelf after it was counted: writing the old number would hide it.
  await inventory.adjust(w.boss, {
    idempotency_key: "gift-0001",
    variant_id: ring.id,
    bin_id: w.bin,
    quantity: -1,
    reason: "Gift",
    write_off: false,
    unit_cost_minor: null,
  });
  await expect(counts.post(w.boss, c.id)).rejects.toThrow("Stock moved after you counted: RING-1");
  expect(await onHand(ring.id)).toBe(56);
  await counts.save(w.boss, c.id, [{ variant_id: ring.id, counted: 54 }]);
  const twice = await Promise.allSettled([counts.post(w.boss, c.id), counts.post(w.boss, c.id)]);
  expect(twice.map((r) => r.status).sort()).toEqual(["fulfilled", "rejected"]);
  expect([await onHand(ring.id), await onHand(saree.id)]).toEqual([54, 40]);
  expect((await reads.stockCount(w.boss, c.id)).differences).toBe(2);
});
it("a cancelled count changes nothing, and suppliers see none of this", async () => {
  const c = await counts.start(w.boss, { bin_id: w.bin, note: "" });
  await counts.save(w.boss, c.id, [{ variant_id: ring.id, counted: 0 }]);
  await counts.cancel(w.boss, c.id);
  expect(await onHand(ring.id)).toBe(54);
  expect((await reads.stockCounts(supplier, {})).rows).toEqual([]);
  expect(await reads.dutyRates(supplier)).toEqual([]);
});
it("the warehouse list shows what is missing", async () => {
  const open = async () => (await reads.warehouseSetup(w.boss)).filter((x) => !x.done).map((x) => x.key);
  expect(await open()).toEqual(["business", "shelves", "packing", "printer", "test_parcel"]);
  await w.sql`update businesses set legal_name = 'Alankaar LLC', address = ${w.sql.json({ line1: "1 Main St", city: "Phoenix" })}`;
  await admin.saveBin(w.boss, { warehouse_id: w.warehouse.id, rack: "A", code: "A1" });
  await admin.saveBusiness(w.boss, { settings: { warehouseReady: ["packing", "printer"] } });
  expect(await open()).toEqual(["test_parcel"]);
});
