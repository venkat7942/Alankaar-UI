# Crawl audit of the existing Alankara application

Date: 29 December 2026. Evidence is the repository `venkat7942/Alankaar-UI` at `main`, the admin at https://alankara-app.vercel.app/admin, and the connected Shopify store. This is an audit of what already runs. It is not a second application.

## What the application already is

| Layer | What it is | Evidence |
|---|---|---|
| Storefront and admin | Next.js in `apps/web` | `apps/web` |
| API | Hono service in `apps/api` | `apps/api/src` |
| Database | Postgres, migrations in the API | `docs/DATABASE.md`, `docs/commerce/05-existing-tables.md` |
| Sign-in | Supabase. Roles: admin, procurement, finance, sales, fulfillment, warehouse, auditor | `apps/web/src/components/modules.ts` |
| Store | Shopify. Two-way jobs exist: products, inventory, orders, payouts, webhooks | `apps/web/src/app/admin/shopify/setup/page.tsx`, `docs/SHOPIFY.md` |
| Accounting | Druthion Books, an event outbox. Not Zoho Books and not QuickBooks | `docs/BOOKS_API.md`, `apps/web/src/app/admin/settings/connections/page.tsx` |
| Payments | Shopify checkout when the store is connected. The admin records payments it did not send | `apps/api/src/services/bills.ts` |
| Files | Supabase storage | `docs/ARCHITECTURE.md` |
| PDF | pdf-lib in `apps/api/src/services/documents.ts` | purchase order, invoice, packing slip, picking list |
| Tests | API integration tests and browser scenarios | `apps/api/tests`, `docs/readiness/test-results.md` |
| Deploy | Vercel for the web app. API is a separate service | `docs/MICROSERVICES.md` |

Books is disconnected until `BOOKS_EVENTS_URL` and `BOOKS_SIGNING_SECRET` are set. Its contract is marked proposed and unverified. Shopify Setup on the live admin reports the shop is not connected until `SHOPIFY_SHOP`, `SHOPIFY_CLIENT_ID` and `SHOPIFY_CLIENT_SECRET` are set. The connected Shopify store's live theme is `alankara-royal-theme`. Horizon is unpublished.

## Root cause of the two document complaints

Purchase orders and customer invoices already download.

- Purchase order: `GET /api/v1/purchase-orders/:id/pdf`, button on `apps/web/src/app/admin/purchase-orders/[id]/page.tsx`.
- Invoice: `invoicePdf` in `apps/api/src/services/documents.ts`, created when payment is confirmed. A draft has no invoice number and the API refuses the PDF.
- Packing slip and picking list use the same renderer.

The pages were plain: black text, no maroon bar, no gold rule, no "India's Timeless Elegance". That is why they did not look like Alankara. The business name, supplier, warehouse, lines, tax and totals already come from the database. They were not missing, and they were not hardcoded.

The branded band is now drawn by `Sheet.add` in that same file, on every page, including later pages. Finalised documents still snapshot the numbers that were true at generation. Books is not asked to draw these PDFs, because its template API was never available.

## Capability inventory

Statuses: Fully functional, Partially functional, Configuration required, External dependency required, Future phase. Crawl does not add a second copy of a row that is already fully functional.

| Module | Feature | Existing implementation | Persistence | Integration | Status | Gap | Priority | Action |
|---|---|---|---|---|---|---|---|---|
| Suppliers | Directory, hold, block, documents, notes | `apps/web/src/app/admin/suppliers`, supplier portal exists but is not required for Crawl | `suppliers` | Books vendor event when connected | Fully functional | WhatsApp is a phone link, not an API | P1 | Reuse. No portal work |
| Sourcing | Proposals and quotes | `admin/proposals`, `admin/sourcing` | `proposals` | Supplier portal if a supplier has a login | Partially functional | A quotation is not required before a purchase order. Direct create already exists | P1 | Reuse. Do not force a quote |
| Purchase orders | Draft, approve, send, accept, revise by not overwriting, cancel, close | `admin/purchase-orders`, `apps/api/src/services/purchase-orders.ts` | `purchase_orders`, `po_lines` | Books event when connected | Fully functional | Branded PDF was plain | P0 | Brand the existing PDF. Done in this change |
| Shipments | Carrier, tracking, partial, delivered | `admin/shipments`, `apps/api/src/services/receiving.ts` | `shipments`, `shipment_lines` | None required | Fully functional | Receipt is refused until the shipment is delivered | — | Reuse |
| Goods receipt | Accepted, damaged, rejected, missing. Accepted stock only | `receiving.ts` | `receipts`, `receipt_lines`, stock moves | Books inventory event | Fully functional | — | — | Reuse |
| Quality | Damaged and missing become a dispute, credit or replacement | `apps/api/src/services/disputes.ts` | `supplier_disputes` | — | Fully functional | Not a separate inspection module | P1 | Reuse the dispute. Do not add a second screen |
| Bills | Supplier invoice, duplicate number refused, match to receipt | `apps/api/src/services/bills.ts`, `admin/bills` | `supplier_bills` | Books `supplier.bill.created` | Fully functional | Books delivery needs credentials | P0 config | Configure Books. Do not rebuild bills |
| Three-way match | Quantity, price and amount tolerances | `admin/settings/rules`, `bills.ts` | bill status `on_hold` | — | Fully functional | A disputed bill is not auto-paid | — | Reuse |
| Supplier payment | Advance after acceptance. Bill payment after approval. Idempotent | `recordPayment` in `bills.ts`, `admin/payments` | `supplier_payments` | Books payment event | Fully functional | Does not send a bank payment | — | Reuse. Bank transfer stays outside |
| Inventory | On hand, reserved, damaged, movements, no oversell, landed cost | `admin/inventory`, stock repository | stock tables | Shopify inventory job | Fully functional | Shopify stock compare waits on credentials | P0 config | Connect Shopify. Do not keep a second stock system |
| Products | Catalogue, categories, collections, variants | `admin/products` | products, variants | Shopify product sync | Fully functional | — | — | Shopify remains the storefront record |
| Customers | Record, history | `admin/customers` | `customers` | Shopify | Fully functional | Guest checkout. No customer accounts, on purpose | Future | Do not add accounts in Crawl |
| Orders | Payment, pick, pack, ship, deliver, cancel, return | `admin/orders`, `apps/api/src/services/orders.ts` | `orders`, fulfillments | Shopify webhooks | Fully functional | Live shop is not connected, so website orders are not arriving | P0 config | Connect Shopify |
| Manual sale | Recorded in admin, channel kept | order create paths, assistant | `orders` | Books invoice event | Partially functional | Channel is a field. No WhatsApp or Instagram API, and Crawl must not add one | P1 | Reuse manual entry |
| Customer invoice PDF | After payment is confirmed | `invoicePdf` | order invoice number | Books may also create an invoice | Partially functional | Was unbranded. Must not create a second invoice sequence | P0 | Brand this PDF. Books stays the accounting invoice when connected |
| Packing slip | Per parcel, no prices | `packingSlipPdf` | fulfillment | — | Fully functional | Now uses the same branded sheet | — | Reuse |
| Returns | Inspection, restock or damaged, one refund | `admin/returns`, orders service | returns, credit | Books credit event | Fully functional | — | — | Reuse |
| Profit | Contribution after fees and shipping on the dashboard | `admin/page.tsx`, reports | orders and cost | — | Fully functional | Empty until orders exist | — | Reuse |
| Shopify | Products, orders, inventory, payouts, webhooks | `admin/shopify` | integration mappings, outbox | Shopify Admin API | Configuration required | Live admin shows disconnected | P0 | Put the three secrets in the environment. Do not write a second sync |
| Books | Outbox, idempotency, retry, reconcile | `admin/books`, `docs/BOOKS_API.md` | financial events | Druthion Books | External dependency required | Contract is unverified. Not Zoho | P0 | Connect only if that API exists. Do not invent Zoho |
| Email | Queued, not assumed sent | shopify messages page | outbox | provider | Configuration required | — | P1 | Configure. Do not pretend a mailto is delivery |
| WhatsApp | Not an integration | phone on supplier and shop | phone field | — | Future phase for an API | Crawl shares by the person opening WhatsApp | P1 | A `wa.me` link is enough |
| Shipping labels | Manual carrier and tracking | logistics pages | fulfillments | — | Fully functional for Crawl | No carrier API required | — | Reuse |
| Dashboard | To ship, in transit, low stock, bills, profit | `apps/web/src/app/admin/page.tsx` | live queries | — | Fully functional | Tiles are zero while Shopify is disconnected | — | Do not add empty menu items |
| Activity | Audit trail | `admin/audit` | audit table | — | Fully functional | — | — | Reuse |
| ServiceNow, portals, contract lifecycle, ESG, forecasting | Named as later phases | — | — | — | Future phase | — | — | Do not build |

## Build, reuse, or wait

Reuse the admin for suppliers, purchase orders, shipments, receipts, bills, match, payments, stock, orders, returns and reports.

Fix, in this change: the PDF sheet. Every purchase order, invoice, packing slip and picking list now carries the maroon band, the gold rule, the business name from the database, and the approved tagline.

Configure, not code: Shopify credentials, then Books if Druthion Books is actually available. Until those env vars exist, the screens correctly say disconnected. A simulated connection must not be called live.

Do not build: a supplier portal, a second invoice number sequence, a second stock ledger, Zoho, ServiceNow, or the Walk, Run and Fly list in the request.

## Tests that already cover the Crawl stories

`docs/readiness/test-results.md` records the practised versions of the necklace purchase, partial bangle receipt, landed cost, invoice total, stock taken once, and the Books outbox. Those tests use the API and a practice shop. They do not prove the live Shopify shop, because that shop is disconnected.

| Requested test | Where it already lives | Still blocked |
|---|---|---|
| Supplier onboarding | Admin suppliers, API | Books vendor link until Books is connected |
| 20 necklaces, ₹2,500, freight ₹5,000, other ₹2,000, ₹85 | Landed cost in the buying services. $33.53 is 2850/85 | A live Books reference |
| Advance ₹20,000 then bill | `recordPayment` advance versus bill | — |
| 50 bangles, 30 received, 2 damaged | Receipt splits accepted and damaged | — |
| PO 100, receipt 90, bill 100 | Match holds the bill | — |
| Full procure to pay | Purchase order, shipment, receipt, bill, payment, close | — |
| Website sale $89.99 − $10 + $5 | Order and invoice PDF | The website order will not arrive until Shopify is connected |
| WhatsApp sale | Manual order with a channel note. PDFs from the same order | No WhatsApp API in Crawl |
| Partial payment, return, duplicate payment, duplicate bill, oversell, cancel, frozen exchange rate | API services and tests cited above | — |
| Books outage | Outbox keeps the event and `admin/books` shows the failure | Cannot be proven against a real Books URL until one is set |

## What this change does not do

It does not email a supplier, send a WhatsApp message, charge a card, or post a Books journal. Those stay disconnected until their credentials exist.
