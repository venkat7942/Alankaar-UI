import { PDFDocument } from "pdf-lib";
import * as base from "@/repositories/base";
import * as purchasing from "@/repositories/purchasing";
import * as stock from "@/repositories/stock";
import * as views from "@/repositories/views";
import { read } from "@/repositories/db";
import type { Actor } from "@alankara/shared/types/actor";
import { localDay } from "@alankara/shared/utilities/dates";
import { formatMoney } from "@alankara/shared/utilities/money";
import { code128 } from "@/utilities/barcode";
import { conflict, invalid, notFound } from "@/utilities/errors";
import { business, requireOwnerOr, requireStaff } from "./common";
import { addressLines, embedFonts, Sheet, type Pdf } from "./documents";

const countryName = (code: string) => new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
/** The shipment as this person may see it, and the rest that is only printed. */
const file = async (actor: Actor, id: string) => {
  const h = await read(actor, (tx) => base.find(tx, "shipments", { id }));
  if (!h) throw notFound("Shipment");
  requireOwnerOr(actor, h.supplier_id, "procurement", "warehouse", "finance", "auditor");
  return read({ ...actor, system: true }, async (tx) => ({
    h,
    b: await business(tx),
    w: (await base.find(tx, "warehouses", { id: h.warehouse_id }))!,
    supplier: (await base.find(tx, "suppliers", { id: h.supplier_id }))!,
    lines: await purchasing.dutiable(tx, id),
    packages: await base.list(tx, "shipment_packages", { shipment_id: id }, "number"),
  }));
};
type File = Awaited<ReturnType<typeof file>>;
function head(s: Sheet, title: string, { h, b, w, supplier }: File) {
  s.text(supplier.legal_name || supplier.name, { size: 12, bold: true, gap: 8 });
  s.text(title, { size: 18, bold: true, gap: 8 });
  s.columns([
    {
      title: "Seller and exporter",
      body: `${supplier.legal_name || supplier.name}\n${addressLines(supplier.address)}\n${supplier.tax_registration && `Tax registration ${supplier.tax_registration}`}`,
    },
    { title: "Buyer", body: `${b.legal_name || b.name}\n${addressLines(b.address)}\n${b.email}` },
    { title: "Deliver to", body: `${w.name}\n${addressLines(w.address)}` },
  ]);
  s.columns([
    { title: "Shipment", body: `${h.number}\nPrepared ${localDay(new Date())}` },
    { title: "From", body: [h.origin, countryName(h.origin_country)].filter(Boolean).join(", ") },
    {
      title: "Carrier",
      body: [h.carrier || h.carried_by, h.tracking_number, h.airway_bill && `Airway bill ${h.airway_bill}`]
        .filter(Boolean)
        .join("\n"),
    },
  ]);
}
const sign = (s: Sheet) =>
  s.text("Name, date and signature of the seller:\n\n\n______________________________________________", { gap: 6 });
/** The invoice customs asks for, filled in from the shipment. The seller checks and signs it before it is uploaded. */
export async function commercialInvoicePdf(actor: Actor, id: string): Promise<Pdf> {
  const f = await file(actor, id),
    s = await Sheet.open(`Commercial invoice ${f.h.number}`);
  head(s, "Commercial invoice", f);
  s.table(
    [
      { label: "Goods", width: 186 },
      { label: "Customs code", width: 84 },
      { label: "Made in", width: 64 },
      { label: "Qty", width: 40, right: true },
      { label: "Unit price", width: 62, right: true },
      { label: "Amount", width: 68, right: true },
    ],
    f.lines.map((l) => [
      [l.description, l.category, l.order_number].filter(Boolean).join("\n"),
      l.hs_code || "To be filled in",
      countryName(l.origin_country),
      String(l.quantity),
      formatMoney(l.unit_cost_minor, l.currency),
      formatMoney(l.quantity * l.unit_cost_minor, l.currency),
    ]),
  );
  s.totals(
    [...Map.groupBy(f.lines, (l) => l.currency)].map(([currency, l]) => [
      `Total ${currency}`,
      formatMoney(
        l.reduce((n, x) => n + x.quantity * x.unit_cost_minor, 0),
        currency,
      ),
    ]),
  );
  const terms = [...new Set(f.lines.map((l) => l.incoterm).filter(Boolean))];
  if (terms.length) s.text(`Delivery terms: ${terms.join(", ")}`, { gap: 6 });
  if (f.lines.some((l) => l.kind === "replacement"))
    s.text("This shipment holds free replacements. Their value is stated for customs only.", { gap: 6 });
  s.text("The seller states that this invoice is true and correct and shows the price of the goods described.", {
    gap: 14,
  });
  sign(s);
  return { filename: `${f.h.number}-commercial-invoice.pdf`, bytes: await s.bytes() };
}
export async function packingListPdf(actor: Actor, id: string): Promise<Pdf> {
  const f = await file(actor, id),
    s = await Sheet.open(`Packing list ${f.h.number}`),
    kg = (g: number) => (g ? `${(g / 1000).toFixed(1)} kg` : "");
  head(s, "Packing list", f);
  s.table(
    [
      { label: "Goods", width: 274 },
      { label: "Your code", width: 90 },
      { label: "Made in", width: 80 },
      { label: "Qty", width: 60, right: true },
    ],
    f.lines.map((l) => [l.description, l.supplier_sku, countryName(l.origin_country), String(l.quantity)]),
  );
  if (f.packages.length)
    s.table(
      [
        { label: "Package", width: 120 },
        { label: "Size", width: 150 },
        { label: "What is inside", width: 154 },
        { label: "Weight", width: 80, right: true },
      ],
      f.packages.map((p) => [
        `${p.kind[0]!.toUpperCase()}${p.kind.slice(1)} ${p.number}`,
        p.length_mm && p.width_mm && p.height_mm
          ? `${p.length_mm / 10} x ${p.width_mm / 10} x ${p.height_mm / 10} cm`
          : "",
        "",
        kg(p.weight_g),
      ]),
    );
  s.totals([
    ["Units", String(f.lines.reduce((n, l) => n + l.quantity, 0))],
    ["Packages", String(f.h.cartons || "")],
    ["Total weight", kg(f.h.weight_g)],
  ]);
  sign(s);
  return { filename: `${f.h.number}-packing-list.pdf`, bytes: await s.bytes() };
}

type Label = { code: string; title: string; note: string; copies: number };
/** Most label printers take 2.25 by 1.25 inch labels. One page is one label. */
const WIDTH = 162,
  HEIGHT = 90,
  MOST = 500;
async function labelsPdf(name: string, labels: Label[]): Promise<Pdf> {
  const total = labels.reduce((n, l) => n + l.copies, 0);
  if (!total) throw conflict("There is nothing to print a label for yet.");
  if (total > MOST) throw invalid(`These are ${total} labels. Print at most ${MOST} at a time.`);
  const pdf = await PDFDocument.create();
  pdf.setTitle("Barcode labels");
  const { plain, bold } = await embedFonts(pdf);
  const fit = (s: string, font: typeof plain, size: number) => {
    let out = s;
    while (out && font.widthOfTextAtSize(out === s ? s : `${out}…`, size) > WIDTH - 12) out = out.slice(0, -1);
    return out === s ? s : `${out}…`;
  };
  for (const l of labels) {
    const widths = l.code.length <= 24 && code128(l.code);
    if (!widths) throw invalid(`${l.code} is too long for a barcode. Give this product a shorter barcode.`);
    const unit = (WIDTH - 20) / widths.reduce((a, b) => a + b, 0);
    for (let i = 0; i < l.copies; i++) {
      const page = pdf.addPage([WIDTH, HEIGHT]);
      const line = (s: string, y: number, size: number, font = plain) => {
        const t = fit(s, font, size);
        page.drawText(t, { x: (WIDTH - font.widthOfTextAtSize(t, size)) / 2, y, size, font });
      };
      line(l.title, 75, 8, bold);
      let x = 10;
      widths.forEach((w, n) => {
        if (n % 2 === 0) page.drawRectangle({ x, y: 32, width: w * unit, height: 37 });
        x += w * unit;
      });
      line(l.code, 21, 8);
      line(l.note, 9, 7);
    }
  }
  return { filename: `${name}.pdf`, bytes: await pdf.save() };
}
/** Labels for one product, for every good piece of a shipment, or for the shelves of a warehouse. */
export async function labels(
  actor: Actor,
  ask: { variant?: string; copies: number; shipment?: string; warehouse?: string },
): Promise<Pdf> {
  requireStaff(actor);
  if (ask.warehouse) {
    const bins = await read(actor, (tx) => views.binOptions(tx, ask.warehouse));
    return labelsPdf(
      "shelf-labels",
      bins.map((b) => ({ code: b.label, title: "Shelf", note: "", copies: 1 })),
    );
  }
  const rows = await read(actor, (tx) => stock.toLabel(tx, ask));
  return labelsPdf(
    "product-labels",
    rows.map((v) => ({
      code: v.barcode || v.sku,
      title: v.title === "Default" ? v.name : `${v.name}, ${v.title}`,
      note: `Made in ${countryName(v.origin_country)}`,
      copies: ask.variant ? ask.copies : v.pieces,
    })),
  );
}
