import * as base from "@/repositories/base";
import * as purchasing from "@/repositories/purchasing";
import { write, type Tx } from "@/repositories/db";
import type { Actor } from "@alankara/shared/types/actor";
import { alreadyPaid } from "@alankara/shared/utilities/buying";
import { invalid } from "@/utilities/errors";
import { toUsdMinor } from "@/utilities/money";
import { audit, requireRole, today } from "./common";

type Rate = Pick<base.Row<"duty_rates">, "hs_code" | "duty_bp">;
export type DutyLine = {
  po_line_id: string;
  description: string;
  hs_code: string;
  value_minor: number;
  /** Null: the broker's answer for this code is not in the app yet. */
  duty_bp: number | null;
  duty_minor: number;
};
/** The rate of the longest known code that this product's code starts with. */
export function rateOf(code: string, rates: Rate[]): Rate | null {
  const digits = code.replace(/\D/g, "");
  return rates
    .filter((r) => digits.startsWith(r.hs_code))
    .reduce<Rate | null>((best, r) => (best && best.hs_code.length >= r.hs_code.length ? best : r), null);
}
/** What customs will probably ask for a shipment. An estimate from the broker's rates; it never reaches Books. */
export async function dutyOf(tx: Tx, shipmentId: string) {
  const rates = await base.list(tx, "duty_rates");
  const lines = (await purchasing.dutiable(tx, shipmentId)).map((l): DutyLine => {
    const value = toUsdMinor(l.quantity * l.unit_cost_minor, l.fx_rate),
      // With DDP the supplier pays customs, so it is already in the price.
      rate = alreadyPaid(l.incoterm, "customs") ? 0 : (rateOf(l.hs_code, rates)?.duty_bp ?? null);
    return {
      po_line_id: l.po_line_id,
      description: l.description,
      hs_code: l.hs_code,
      value_minor: value,
      duty_bp: rate,
      duty_minor: Math.round((value * (rate ?? 0)) / 10_000),
    };
  });
  return { lines, total_minor: lines.reduce((n, l) => n + l.duty_minor, 0) };
}
export function saveDutyRate(
  actor: Actor,
  input: { hs_code: string; duty_bp: number; note: string; confirmed_on: string },
) {
  requireRole(actor, "procurement", "finance");
  if (input.confirmed_on > today()) throw invalid("Use today's date or an earlier one.");
  return write(actor, async (tx) => {
    const before = await base.find(tx, "duty_rates", { hs_code: input.hs_code }),
      values = { ...input, updated_by: actor.userId, updated_at: new Date() };
    const row = before
      ? await base.update(tx, "duty_rates", before.id, values)
      : await base.insert(tx, "duty_rates", values);
    await audit(tx, actor, "duty_rate.set", "duty_rate", row.id, { before_bp: before?.duty_bp ?? null, ...input });
    return row;
  });
}
export function removeDutyRate(actor: Actor, id: string) {
  requireRole(actor, "procurement", "finance");
  return write(actor, async (tx) => {
    const row = await base.lock(tx, "duty_rates", id, "Duty rate");
    await base.remove(tx, "duty_rates", id);
    await audit(tx, actor, "duty_rate.removed", "duty_rate", id, { hs_code: row.hs_code, duty_bp: row.duty_bp });
    return { id };
  });
}
