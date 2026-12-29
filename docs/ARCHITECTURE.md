# Architecture

Two Next.js apps that are deployed separately, one Postgres database, one repository.

```
Browser (admin, supplier portal)
        |  session cookie
        v
  apps/web: screens, sign-in         Other systems      Shopify            Scheduler
        |  bearer token                 | ak_ key         | signed webhook   | secret key
        v                               v                 v                  v
  apps/api: src/app/api/v1/[...path]  ->  middleware (access, scopes, limits, validation, errors)
        v
  controllers  ->  services  ->  repositories  ->  Postgres (Supabase)
                      |
                      +-> integrations: shopify, books, shipping, email, ai, supabase (sign-in, files)
```

| Folder                      | Job                                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `apps/api/src/controllers`  | The route table: path, who may call it, input rules, which service runs. `API_CONTRACTS.md` and `openapi.json` come from it. |
| `apps/api/src/services`     | Business rules and transactions. No SQL (a lint rule checks this).                                                           |
| `apps/api/src/repositories` | All SQL.                                                                                                                     |
| `apps/api/src/integrations` | One adapter per outside system behind the interfaces in `types.ts`.                                                          |
| `apps/api/src/validators`   | Input and settings rules.                                                                                                    |
| `packages/shared/src/dto`   | The shape of every answer. The API checks its answers against it, and the screens take their types from it.                  |
| `apps/web/src/client`       | How a screen calls the API, and the page guards.                                                                             |
| `apps/web/src/app`          | Screens. `app/api` passes the browser's requests on to the API, with the person's token added on the server.                 |

## Who is asking

- **People** sign in on the screens. The token stays in a cookie that page scripts cannot read. `apps/web` sends it to the API, which verifies it and loads the person's roles from the database on every request.
- **Other systems** send a key. A key has scopes, staff roles and a limit for each minute, and can never move money or change people and settings. See `CONNECTING.md`.
- The API ignores cookies, so another website cannot act as a signed-in person. `apps/web` refuses changes that come from another site.

One route file serves every path, so each request passes the same access, origin, size and validation checks.

## Two ways to the database

- **Reads** run with `set local role authenticated` and the person's ID, so row level security decides what they see. A mistake in a page cannot show one supplier another supplier's rows.
- **Changes** run on the service connection after the service checks role and ownership. Browsers have no write rights on any table.

## Rules that hold under load

- Stock changes only by adding to `inventory_movements`. A trigger updates the balances. `CHECK` rules refuse negative stock and reserving more than exists.
- Every movement, receipt, payment, event and webhook has a unique key. The same key twice does nothing.
- Rows are locked before they are judged, in a fixed order.
- Status changes must be listed in `app.state_transitions`. A trigger refuses others and writes the history.

## Outside systems

Nothing calls a provider inside a database transaction. Changes to send are written to `outbox` or `financial_events` in the same transaction as the business change, then sent right after the reply and again by the scheduler. Failures wait 1 minute, then longer each time, up to 6 hours. After 10 tries, or a refusal that will not pass by itself, the item stops and shows in the admin for a person.

## The shop front and Shopify: decision of 27 December 2026

**State: proposed.** The first two points are safe to go on with. The third waits for the owner's yes, because the brief makes Shopify the owner of the catalog unless another model is written down and approved. This is that text.

### 1. The shop stays a Next.js app on Vercel

|                          | Next.js shop, kept                                          | Shopify theme                            |
| ------------------------ | ----------------------------------------------------------- | ---------------------------------------- |
| What exists              | Shop, cart, search, editor for the home page, browser tests | Nothing. It starts from zero             |
| Temple look and movement | Free                                                        | Possible, inside the limits of sections  |
| Changed by the owner     | Sections, categories, menus and pages in our admin          | Shopify's theme editor, which is richer  |
| Filters by category      | Built, from our own fields                                  | Through Shopify's Search & Discovery app |
| Cost                     | Paid hosting before selling                                 | None extra, or $150 for a bought theme   |

A theme would be the better choice for a new shop without an app. Here it would throw away working parts and give the owner two places to edit. So: no theme, and nothing is bought.

### 2. Payment is Shopify's alone

One checkout, on Shopify's page. No Stripe. Shopify decides tax, shipping price, discounts, payment and refunds, and keeps customer accounts. Our cart asks Shopify for a checkout and refuses to go on when a price differs.

### 3. Who owns the catalog

| Subject                                  | A. Alankaar owns it (proposed)                                     | B. Shopify owns it                                                                |
| ---------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Name, text, price, photos                | Changed in either place. When both changed, Alankaar's value stays | Changed in Shopify only                                                           |
| Category tree and fields                 | Alankaar, copied to Shopify                                        | Shopify fields and entries, because collections are flat                          |
| Stock                                    | Alankaar, from receipts and counts, sent to Shopify                | Shopify. Lots and landed cost must then follow it                                 |
| Orders, payment, customers, tax, refunds | Shopify                                                            | Shopify                                                                           |
| The shop reads products from             | Our API, showing only what Shopify can also sell                   | Shopify's Storefront API                                                          |
| To build                                 | The copy of the tree, menu and fields to Shopify                   | Catalog reading, filters, search, drafts, versions, import checks and stock again |
| When Shopify is away                     | The shop still shows goods; only payment waits                     | The shop shows what is cached                                                     |

**Why A.** Every unit here belongs to a lot with a true cost from India. A number typed into Shopify has no lot, so the landed cost and the profit would be wrong. The back office, the drafts and the import check also stand on this model, with their tests. A customer sees no difference: price and stock at the payment page are Shopify's in both.

**What the owner gives up with A:** stock cannot be corrected in Shopify, and new filters are made in our admin.

**Way back.** The shop talks to our API only. Its answers can later be filled from Shopify without changing a screen.

### Rules from this decision

- A demonstration product exists only on a computer or on the test copy, never in the live database or the paid store.
- The paid store is connected only after every check on the development store has passed, and with the owner's yes.
- The look of the shop lives under `.shop`. The admin and the supplier portal do not change with it.
