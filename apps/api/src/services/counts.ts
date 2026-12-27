import * as base from "@/repositories/base";
import * as stock from "@/repositories/stock";
import { write, type Tx } from "@/repositories/db";
import type { Actor } from "@alankara/shared/types/actor";
import { conflict, notFound } from "@/utilities/errors";
import { audit, requireRole } from "./common";
import { adjustIn } from "./inventory";

const opened = async (tx: Tx, id: string) => {
  const c = await base.lock(tx, "stock_counts", id, "Stock count");
  if (c.status !== "open") throw conflict("This count is finished.");
  return c;
};
/** Starts a count of one shelf with everything the app believes is on it. */
export function start(actor: Actor, input: { bin_id: string; note: string }) {
  requireRole(actor, "warehouse");
  return write(actor, async (tx) => {
    if (!(await base.find(tx, "bins", { id: input.bin_id }))) throw notFound("Bin");
    await base.advisoryLock(tx, `count:${input.bin_id}`);
    const busy = await base.find(tx, "stock_counts", { bin_id: input.bin_id, status: "open" });
    if (busy) throw conflict(`${busy.number} already counts this shelf. Finish or cancel it first.`);
    const c = await base.insert(tx, "stock_counts", {
      ...input,
      number: await base.nextNumber(tx, "SC"),
      created_by: actor.userId,
    });
    for (const s of await stock.inBin(tx, c.bin_id))
      await base.insert(tx, "stock_count_lines", { count_id: c.id, variant_id: s.variant_id, expected: s.on_hand });
    await audit(tx, actor, "stock_count.started", "stock_count", c.id, { number: c.number });
    return c;
  });
}
/** Keeps the numbers typed in. What the app has at this moment is kept beside each, so later sales do not look like a difference. */
export function save(actor: Actor, id: string, lines: { variant_id: string; counted: number | null }[]) {
  requireRole(actor, "warehouse");
  return write(actor, async (tx) => {
    const c = await opened(tx, id),
      now = await stock.inBin(tx, c.bin_id);
    for (const l of lines) {
      if (l.counted === null) continue;
      if (!(await base.find(tx, "variants", { id: l.variant_id }))) throw notFound("Product");
      const values = {
          counted: l.counted,
          expected: now.find((s) => s.variant_id === l.variant_id)?.on_hand ?? 0,
        },
        key = { count_id: id, variant_id: l.variant_id },
        old = await base.find(tx, "stock_count_lines", key);
      if (old) await base.update(tx, "stock_count_lines", old.id, values);
      else await base.insert(tx, "stock_count_lines", { ...key, ...values });
    }
    return c;
  });
}
/** Writes every difference to the stock, once. If something moved after it was counted, nothing is written. */
export function post(actor: Actor, id: string) {
  requireRole(actor, "warehouse");
  return write(actor, async (tx) => {
    const c = await opened(tx, id),
      bin = (await base.find(tx, "bins", { id: c.bin_id }))!,
      lines = (await base.list(tx, "stock_count_lines", { count_id: id })).sort((a, b) =>
        a.variant_id.localeCompare(b.variant_id),
      );
    const sku = async (v: string) => (await base.find(tx, "variants", { id: v }))!.sku;
    for (const l of lines) await stock.lockStock(tx, l.variant_id, bin.warehouse_id);
    const now = await stock.inBin(tx, c.bin_id),
      waiting: string[] = [],
      moved: string[] = [];
    for (const l of lines) {
      if (l.counted === null) waiting.push(await sku(l.variant_id));
      else if (l.expected !== (now.find((s) => s.variant_id === l.variant_id)?.on_hand ?? 0))
        moved.push(await sku(l.variant_id));
    }
    for (const s of now) if (!lines.some((l) => l.variant_id === s.variant_id)) waiting.push(await sku(s.variant_id));
    if (waiting.length) throw conflict(`Not counted yet: ${waiting.join(", ")}. Enter 0 when nothing is there.`);
    if (moved.length)
      throw conflict(`Stock moved after you counted: ${moved.join(", ")}. Count these again and save, then finish.`);
    if (!lines.length) throw conflict("Nothing was counted. Add what you found, or cancel this count.");
    for (const l of lines) {
      const quantity = l.counted! - l.expected;
      if (quantity)
        await adjustIn(tx, actor, {
          idempotency_key: `count-${id}-${l.variant_id}`,
          variant_id: l.variant_id,
          bin_id: c.bin_id,
          quantity,
          reason: `Stock count ${c.number}`,
          write_off: false,
          unit_cost_minor: null,
        });
    }
    await audit(tx, actor, "stock_count.posted", "stock_count", id, {
      number: c.number,
      products: lines.length,
      differences: lines.filter((l) => l.counted !== l.expected).length,
    });
    return base.setStatus(tx, "stock_counts", id, "posted", "", { posted_at: new Date() });
  });
}
export function cancel(actor: Actor, id: string) {
  requireRole(actor, "warehouse");
  return write(actor, async (tx) => {
    const c = await opened(tx, id);
    await audit(tx, actor, "stock_count.cancelled", "stock_count", id, { number: c.number });
    return base.setStatus(tx, "stock_counts", id, "cancelled");
  });
}
