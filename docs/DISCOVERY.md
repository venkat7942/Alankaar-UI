# Phase 0: what exists, what is missing, what comes next

27 December 2026. Nothing in a live system was changed to write this. The live systems were only read.

## 1. In short

- **Most of the back office is built.** Buying, warehouse, landed cost, orders, returns and the link to Shopify exist, and their tests pass.
- **The shop front works but is plain and empty.** No product is published, and four things from the brief are missing: the new look, compare, quick view, and customer accounts.
- **No real Shopify store has ever been connected.** Everything about payment, tax, shipping and refunds is proven only against a simulated Shopify.
- **One fault is live now.** See the next section.

## 2. Fault in the live app

The code of pull request 3 went online on 27 December 2026. Its database file `20261227000100_operations.sql` was not applied, neither to the live nor to the test database. `STATUS.md` says it has to come first.

|                      |                                                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Proof                | The live log shows `relation "duty_rates" does not exist` for `warehouse-setup`, once, on 27 December at 14:00 Phoenix time |
| Broken until applied | Warehouse setup list, duty rates, shelf counts, saving the import checklist of a shipment                                   |
| Checked and fine     | The public shop, `GET /health`                                                                                              |
| Repair               | Apply that one file to both databases. It adds three tables and one column, and changes no existing row                     |
| Prevention           | The deploy job should stop when the database lacks a file that the code brings. Proposed for Phase 1                        |

It waits for the owner's yes, as `CLAUDE.md` requires for every migration.

## 3. What was checked

| Check                                                | Result                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| Format, lint, types on `shopify-two-way` (`5c4dfac`) | Passed                                                                          |
| Unit and integration tests, same commit, Postgres 17 | 338 of 338 passed, in 26 files                                                  |
| Browser tests, same commit                           | 198 of 198 passed on phone, tablet and computer sizes, with a simulated Shopify |
| Live database, structure                             | 11 of 12 files applied. 96 tables, all with row level security                  |
| Live website                                         | Home page and category pages open. 0 products. Policy pages are not published   |
| Vercel                                               | 4 projects, all on the free Hobby plan. Live copy runs `main` at `96b1ff5`      |
| Settings of the live API                             | No Shopify, email, label or AI key                                              |
| Settings of the test API                             | Six secrets are missing, so the test copy opens with "This page did not load"   |

## 4. The systems

| System                                    | State                                                                                                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub `Alankaar-UI`, public              | `main` goes online by itself after the checks. Open: PR 2 (museum gallery), PR 4 (two-way Shopify)                                           |
| Live copy                                 | `alankara-app`, `alankara-api` and their own database                                                                                        |
| Test copy                                 | `alankara-test`, `alankara-test-api` and their own database. Older than `main`                                                               |
| Shopify development store `alankara-test` | Shopify's generated sample goods, standard theme, closed by a password                                                                       |
| Shopify paid store, "My Store"            | Advanced plan, US dollars. No product, one empty collection, standard theme, no digital wallet switched on. Nothing in the code points to it |
| Stripe                                    | Not in the code. The brief mentions it; the earlier decision was to leave it out. That fits the brief's own rule of one checkout             |

A **preview** for this project means the test copy: pushing to the branch `test` puts it online. Vercel's own previews have no settings on purpose, so they can never write to the live database.

## 5. What exists already

| Area                    | Built                                                                                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog                 | Category tree with own fields, 6 main and 33 sub categories, 9 collections by hand or by rule, one product in many collections, drafts and versions, photos resized to WebP, scheduled publishing    |
| Shop                    | Home from editable sections, categories, collections, search, filters with counts, product page, wishlist and last seen in the browser, cart, guest checkout, private order tracking, return request |
| Search engines          | Product and breadcrumb data, canonical address, sitemap, robots, redirects, Open Graph                                                                                                               |
| Shopify, simulated only | Publish products, two-way products, parcels and returns, stock, cart to Shopify's payment page, signed messages counted once, refunds, payouts, queue with retries                                   |
| Operations              | Suppliers, quotes, purchase orders, inbound, duty, customs papers, receiving, lots, landed cost, pricing, picking, packing, labels, returns, bills, payments                                         |
| Safety                  | Roles, row level security, secrets only on the server, limits, checked input, audit history                                                                                                          |

## 6. Gap analysis

| Brief section           | Today                                                                | Missing                                                                                                              | Phase |
| ----------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----- |
| 4 to 6 Brand, design    | A brinjal and gold look with drawn _muggu_ lines, name in plain type | New palette, logo family, 14 category icons, motifs, email and invoice branding                                      | 1     |
| 7 Motion                | None, by the old design rule                                         | Temple hero, slow movement, light, reveals, still version for reduced motion                                         | 1     |
| 8 Categories            | 6 main, 33 sub                                                       | The brief has **14 main and 121 sub**. Banner for phone, search text, related collections and promotion per category | 2     |
| 8 In Shopify            | One flat collection per category, made at the first publish          | The whole tree as collections, a menu, and fields that say which is whose parent                                     | 2     |
| 9 Product template      | Eight steps, one product at a time                                   | Import by file with checks, many photos at once, changing many at once                                               | 2     |
| 10 Home                 | 5 kinds of section                                                   | Showcase, festival, wedding, story, newsletter and support sections, separate phone picture                          | 1     |
| 11 Collection pages     | Crumbs, subcategories, filters, sort, pages                          | Banner, icons, quick view, compare, quick add, phone drawer, related collections                                     | 3     |
| 12 Product page         | Gallery, choices, buy now, care, related, last seen                  | Zoom, video in the page, size guide, compare, bought together, delivery and return lines                             | 3     |
| 14 Checkout             | Cart goes to Shopify's page                                          | Everything that needs a real store: discounts, tax, shipping, payment, failure, refund                               | 4     |
| 15 Customer account     | None. Guests track by a private link                                 | Shopify customer accounts: orders, addresses, wishlist kept across devices                                           | 4     |
| 16 Shipping             | Parcels, labels through Shippo (never tried)                         | Zones, rates and profiles in Shopify, rules for fragile, heavy and restricted goods, lost and damaged parcels        | 4, 5  |
| 17 Policies             | Empty pages                                                          | Drafts, clearly marked, for approval                                                                                 | 6     |
| 18 Operations           | Mostly built                                                         | Tax report, gift cards through Shopify                                                                               | 5     |
| 19 Marketing            | Collections, dated announcement                                      | Newsletter, back in stock, festival pages, bundles, reviews, WhatsApp, contact form                                  | 5     |
| 20 Search and measuring | Search part built                                                    | Consent first, then Analytics, Search Console, Merchant Center, Meta Pixel                                           | 6     |
| 21 Security             | Mostly built                                                         | Monitoring with an alarm, a tried restore from backup, deploy check from section 2                                   | 6     |
| 22 Speed, accessibility | Rules in `DESIGN.md`                                                 | AVIF, measured Core Web Vitals, WCAG 2.2 AA check of the new screens                                                 | 6     |

## 7. Facts that shape the work

**The palette needs rules.** Contrast, worked out for the six colors in the brief:

| Pair                               | Contrast   | Text                   |
| ---------------------------------- | ---------- | ---------------------- |
| Charcoal on ivory                  | 15.12      | Any                    |
| Maroon on ivory, ivory on maroon   | 9.40       | Any                    |
| Emerald on ivory, ivory on emerald | 8.67       | Any                    |
| Gold on charcoal, charcoal on gold | 7.06       | Any                    |
| Gold on maroon                     | 4.39       | Large only (needs 4.5) |
| Gold on emerald                    | 4.05       | Large only             |
| Sandalwood on ivory                | 2.72       | Never. Decoration only |
| Gold on ivory, gold on white       | 2.14, 2.43 | Never. Decoration only |

So gold is a line, an edge and a light. It is not a text color on ivory, and a gold button carries charcoal text.

**Shopify has no categories inside categories.** Collections are flat, and a menu holds three levels at most ([menuCreate](https://shopify.dev/docs/api/admin-graphql/2026-07/mutations/menuCreate)). The tree stays in Alankara, and Shopify gets a copy as collections, menu and fields.

**The payment page is Shopify's.** Own building blocks on its information, shipping and payment steps need Shopify Plus ([checkout extensions](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04)). The paid store is on Advanced, so our look there is limited to what its checkout settings offer.

**Some goods need an answer before they are listed.** This is a list of questions for a customs broker and the carriers, not legal advice.

| Goods                                | Ask                                                                                                                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Camphor                              | Synthetic camphor is UN 2717, a flammable solid ([NOAA](https://cameochemicals.noaa.gov/unna/2717)). Which carrier takes it, by ground only, in what packing and size? |
| Dhoop, incense, sambrani             | Carrier rules and warning labels                                                                                                                                       |
| Kumkum, sindoor, vibhuti, chandanam  | Rules for cosmetics, permitted colors, a laboratory test for lead                                                                                                      |
| Turmeric, rice, akshata, betel items | Rules for food and for plants. If not for eating, how must the label say so?                                                                                           |
| Karungali                            | It is wood: import declaration for plants and wood, and India's export rules                                                                                           |
| Children's wear                      | Laboratory test and certificate, see `plans/start-operations.md`                                                                                                       |
| Brass items                          | The extra metal duty in the same plan                                                                                                                                  |
| Watches                              | Marking of the country on the movement and case, batteries                                                                                                             |

The categories can be built at once. A product in them stays unpublished until its import check is cleared, which the app already enforces.

## 8. Where the brief and earlier decisions disagree

The brief is newer, so it wins, except where the table says that the owner has to choose.

| Subject              | Earlier                                | Brief                              | Now                                                                                                                    |
| -------------------- | -------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Name                 | ALANKAAR planned, Alankara in the code | ALANKARA                           | ALANKARA                                                                                                               |
| Look of the shop     | Brinjal, drawn lines, no movement      | Temple architecture, movement      | The brief, for the shop only. Admin and supplier screens keep their look. `DESIGN.md` changes in the same pull request |
| Languages            | Telugu beside English                  | Not mentioned                      | English. The Telugu names stay stored                                                                                  |
| Accounts             | Guests only                            | Shopify accounts                   | Both: guests may still buy                                                                                             |
| Shopify theme        | None                                   | Consider one                       | None. See `ARCHITECTURE.md`                                                                                            |
| Owner of the catalog | Alankara, Shopify gets a copy          | Shopify, unless approved otherwise | **The owner chooses.** See `ARCHITECTURE.md`                                                                           |
| Museum photos        | A "Heritage" page (PR 2)               | Not mentioned                      | Left alone                                                                                                             |

## 9. Plan

Each phase is its own set of pull requests, first on the test copy, and goes online only with the owner's yes.

| Phase | Content                                                                                                                  | Finished when                                                                                                            | Waits for                                        |
| ----- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| 1     | Design tokens, logo family, 14 icons, temple drawings as SVG, header with mega menu, footer, home sections, deploy check | Every section can be edited in the admin. Pictures for phone and computer. Contrast, keyboard and reduced motion checked | Nothing. The live fault should be repaired first |
| 2     | 14 main and 121 sub categories, their fields and filters, copy to Shopify, import by file                                | A test file with good and bad rows gives the right products and clear errors, and the tree is in the test store          | Owner of the catalog, six secrets                |
| 3     | Listing, product page, search suggestions, compare, quick view, cart drawer                                              | Browser tests for each on phone and computer                                                                             | Nothing                                          |
| 4     | Real checkout, accounts, discounts, shipping, tax, refunds, all in the test store                                        | A test payment, a refused card and a refund, each with its order number                                                  | Six secrets, test payments switched on           |
| 5     | Operations with real Shopify messages, newsletter, reviews, back in stock                                                | One order followed from supplier to refund                                                                               | Email service                                    |
| 6     | Speed, accessibility, security, policies, launch list                                                                    | `DEFINITION_OF_DONE.md` and section 27 of the brief pass                                                                 | Policies, real photos, paid hosting              |

Photographs are the largest thing that code cannot make. Until they exist, Phase 1 uses original drawings, and names each photo or film that is needed with its size.
