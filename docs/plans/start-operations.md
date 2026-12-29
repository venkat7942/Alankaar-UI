# Plan: start operations, then renew the shop

Draft for the owner's yes, 27 December 2026. Nothing in it is built yet.

**Goal, in your words:** start operations, at least get shipping from India to the USA, and keep the warehouse ready.

**So the order is:** 1. goods and warehouse, 2. the new shop front, 3. a test order through Shopify, 4. the rest of your list, 5. open. Parts 1 and 2 do not wait for each other.

## 1. What I found

| Area                   | Today                                                                                                                                                      |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| India to USA           | **Built and tested on a computer:** supplier, order, bill, cartons, dispatch, customs, delivery, counting, damage, landed cost. Never used with real goods |
| Warehouse work         | **Built:** stock history, shelves, picking, packing, tracking number. Missing: stock-count sessions                                                        |
| Real system            | Online but **empty**: no warehouse, no product, no order yet. One supplier is invited, and the invitation email waits for a mail service                   |
| Customs papers         | You can upload them, and dispatch is refused without them. The app cannot make them, and it does not work out duty                                         |
| Shop front             | Works, but too plain: no picture menu, no search suggestions, no second photo, no quick view, no cart drawer, no "shop the look"                           |
| Two languages at once  | Yes, a fault: Telugu names stand beside the English ones in the shop, in the category list and when adding a product                                       |
| Website editor         | Has drafts, preview, publish and going back to an old version. Missing: colors, separate phone picture, scheduling, hotspots                               |
| Shopify                | Built, never tried with a real store. The test copy is online but waits for its six secrets                                                                |
| Your five new pictures | Good for the hero and three categories. 2 to 3 MB each, so they must be made smaller. Pictures for Men, Home Décor and Gifts are missing                   |

## 2. Import rules that change the plan

I am not a customs broker. Rates change, so a **licensed US customs broker confirms every line before you pay a supplier.**

- **No more duty-free small parcels.** The $800 exemption is suspended for all countries and all ways of shipping. Every shipment pays duty and needs an entry. [Federal Register, June 2026](https://www.federalregister.gov/documents/2026/06/24/2026-12670/indefinite-suspension-of-the-de-minimis-exemption-for-merchandise-arriving-through-all-modes-other)
- **India pays an extra 10%** on top of the normal duty since 24 July 2026. [EY](https://taxnews.ey.com/news/2026-1607-ustr-finalizes-section-301-forced-labor-tariffs-on-60-economies-additional-tariffs-of-10-percent-or-125-percent-take-effect-24-july-2026) A trade deal at 17% and a separate, higher proposal are being discussed, so the rate can change early in 2027. [Business Standard](https://www.business-standard.com/economy/news/from-penalties-to-proposed-17-rate-a-timeline-of-us-tariffs-on-india-126121500208_1.html)
- **Brass and copper can cost much more.** Copper goods are under a separate duty on the full value. Sources name 25% or 50%, depending on the exact code. [C.H. Robinson](https://www.chrobinson.com/en-us/resources/insights-and-advisories/client-advisories/2026q2/04-06-2026-us-expands-n-increases-sec232-tariffs-on-aluminum-steel-n-copper-effective-apr-6/)
- **Above $2,500 a formal entry is the general rule.** For commercial clothing and fabric, US Customs says it applies at any value; that page is some years old, so ask the broker. [CBP](https://www.cbp.gov/trade/basic-import-export/internet-purchases)
- **Sarees and clothing need a label** with fiber content, "Made in India", and the maker's or importer's name or number. The importer answers for it. [FTC](https://www.ftc.gov/business-guidance/resources/threading-your-way-through-labeling-requirements-under-textile-wool-acts)
- **Anything for children of 12 and under** needs laboratory tests and a certificate, filed electronically since 8 July 2026. [CPSC](https://cpsc.gov/Newsroom/News-Releases/2025/CPSC-Approves-Final-Rule-to-Implement-eFiling-for-Certificates-of-Compliance)

**My recommendation for the first shipment:** small, by air courier, **adult imitation jewellery only**, goods worth less than $2,500. Sarees go second, with a broker and correct labels. Leave out brass, copper and children's goods until the broker has given the rate and the rules. Ask the broker also about kumkum, incense, wood, shell and feathers.

## 3. Part 1: goods and warehouse

### What you do

1. Find a customs broker, or a courier that clears customs for you. Ask: the code and duty for each product type, who the importer is, and whether you need a bond.
2. Settings, Warehouses: add the US warehouse with its real address. Settings, Business: today's rupee rate.
3. Approve the first supplier. Ask for samples, weights, material, and the export registration they ship under.
4. Choose 10 to 20 products for the trial.

### What I build

| #   | Work                                                                                                                              | Why                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1   | **Customs papers:** a commercial invoice and packing list as PDF, filled in from the shipment, for the supplier to check and sign | A wrong paper stops goods at customs                 |
| 2   | **Duty in the estimate:** a duty % for each customs code, typed from the broker's answer, added to the landed cost and the price  | Today duty is known only after you pay it            |
| 3   | **Import checklist** on each shipment: broker, codes confirmed, "Made in India", fabric label, no children's goods, papers        | Today it is one tick and a note                      |
| 4   | **Barcode labels** to print for products and shelves                                                                              | Counting and picking without mistakes                |
| 5   | **Stock-count sessions:** count a shelf, see the differences, post them once                                                      | Already agreed earlier                               |
| 6   | **Warehouse setup guide** on the dashboard: warehouse, shelves, packing material, label printer, test parcel                      | You see what is missing until the warehouse is ready |

### Rehearsal, then the real one

- **Rehearsal on the test copy:** order 100 pieces, make the papers, ship 5 cartons, clear customs, count 96 good, 3 damaged, 1 missing, add freight and duty, print labels, count the shelf, pack one parcel.
- **Real shipment:** the same steps on the real system, entered by you, with me beside you.

**Done when:** the real cartons are counted into the US warehouse, every good piece has a shelf and a barcode, its true cost is known, and a test parcel has left with a tracking number.

## 4. Part 2: the new shop front

One pull request for each step, each with pictures for computer and phone. Nothing goes live without your yes.

| Step | What you get                                                                                                                                                                                                           |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1  | **One language at a time.** English everywhere. A language switch at the top of the shop changes the whole page; two languages never stand side by side. The admin is English only                                     |
| 2.2  | **ALANKAAR look:** your eight colors, new heading letters, name and tagline changeable in Settings. **Home page** with your hero, category cards, new arrivals, collections, budget, pooja, story and service sections |
| 2.3  | **Header:** announcement bar, sticky menu with pictures, search suggestions, wishlist, track order, bag. Staff sign-in stays a small link in the footer                                                                |
| 2.4  | **Listing and product page:** second photo, quick view, quick add, zoom, swipe, sticky "Add to cart" on phones, recently viewed products, better empty search                                                          |
| 2.5  | **Cart drawer** with quantities, subtotal and matching products                                                                                                                                                        |
| 2.6  | **Shop the look:** points on a photo that you place in the admin, one piece or the whole look into the cart                                                                                                            |
| 2.7  | **Website editor:** every new section can be edited, moved, hidden, scheduled and previewed for computer, tablet and phone                                                                                             |

**About translation:** the words of the shop and the category names I can prepare in the second language; a person who reads it must check them. Product texts need a translation for each product. Until one exists, that text is shown in English.

**About pictures:** your model and jewellery pictures are for mood. They must not look like products you can deliver. "Shop the look" opens only with real pieces photographed by you.

**The 115 museum photos** (pull request 2) do not go on the home page. They move to one "Heritage" page, as your prompt asks.

**Explore India** opens region by region, when real products from that region exist. An origin must be true.

## 5. Part 3: a test order through Shopify

1. You fill in the six secrets of the test copy ([go-live guide](../GO_LIVE.md), section 7).
2. I run your seven tests: product, search, checkout for $159.98, order in the admin, pick and ship, return, and the failures.
3. Each of the 12 blocked Shopify checks becomes passed or failed, with proof.

The practice products belong in the test copy of Alankaar, which sends them to Shopify. Import by file is only good for looking at them inside Shopify.

## 6. Part 4: the rest, and part 5: open

- **Part 4:** Store Readiness with a percentage, severity and "Fix now" for your eight groups (38 checks exist); sample shop with 60 products and 120 variants on the test copy only; speed and phone checks; film in the hero later.
- **Part 5, before the first real customer:** paid Vercel plan (the free one is not for selling), paid Shopify plan, email service, your policy texts, real photos, an accountant's look at sales tax and cost. You decide each cost.

## 7. What I would not do

| In your message                              | My advice                                                                                                                               |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| "Scaffold an app" guide (`shopify app init`) | **Skip it.** It makes a second, empty app. Alankaar already is the app, and your app "Alankaar test" gives it the keys                  |
| Upload a theme or connect GitHub to Shopify  | **Skip it.** Our shop is a Next.js website, not a Shopify theme. Shopify gives us products, payment and orders                          |
| Xtra theme for $150                          | **Do not buy it.** I take only ideas from it, no code and no pictures                                                                   |
| Snowboard products                           | They stay in the test store and are kept out of our shop, because our shop shows only Alankaar's products. Deleting them needs your yes |
| Rebuild admin, stock or payment              | **No.** They work and are tested                                                                                                        |

The Sidekick prompt is safe to run, because it asks only for a review. Send me its answer.

## 8. What I need from you

1. **The name:** ALANKAAR, ALANKAR or Alankaar? Your message uses all three. I plan with **ALANKAAR**, only as a name people see.
2. **The second language:** I plan with **Telugu**. Others can follow.
3. **First goods:** is adult imitation jewellery by air right for the trial?
4. **The US warehouse:** does it exist already, and does it have a label printer?

Database changes in part 1 need new files. I show them and ask before I apply them to your real database.

## 9. Your 19 sections, and where they are

| Section                              | Part                          |
| ------------------------------------ | ----------------------------- |
| 1 Audit, 2 Architecture              | This plan. Architecture stays |
| 3 Design, 4 Header, 5 Home           | 2.2, 2.3                      |
| 6 Listing, 7 Search, 8 Product       | 2.3, 2.4                      |
| 9 Shop the look, 10 Cart             | 2.6, 2.5; checkout in part 3  |
| 11 Shopify, 17 Business tests        | Part 3                        |
| 12 Website editor                    | 2.7                           |
| 13 Guided admin                      | Built; extended in part 1     |
| 14 Readiness, 15 Demo shop, 16 Speed | Part 4                        |
| 18 Delivery, 19 Acceptance           | Every part                    |
