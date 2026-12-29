# Shopify integration

API version 2026-10, Admin GraphQL. The app signs in with its client ID and secret.

## The theme

`shopify/` holds the theme "Alankaar Royal". `node shopify/build.mjs ../theme` copies the colors, layout, motion, fonts and pictures of the website into it, so change the website first and then build. The result lives on the branch `shopify-theme`; never edit it there. `shopify/theme` is the Liquid, `shopify/client.ts` its script. A product with the tag `coming-soon`, or with a price of 0, says Coming soon and cannot be bought: take the tag off when it goes on sale. The metafield `alankaar.picture_note` says what a picture is ("Drawing, photo to come"); empty it when the real photo is there. `shopify/products.mjs` prints the coming pieces of `showcase.ts` as input for Shopify, and sends nothing.

## Who owns what

| Field                                                        | Direction                                                                        | When both sides changed                                            |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| New products, with photos, variants, price, weight, barcode  | Both ways. From Shopify they arrive as drafts                                    | The same SKU is linked, never made twice                           |
| Name, description, brand, price, sale price, weight, barcode | Both ways                                                                        | Alankaar's value stays and is sent. The product's history names it |
| Type, tags, origin, customs code, variants made here         | To Shopify. Tags of a product that came from Shopify are left alone              |                                                                    |
| Photos                                                       | From Shopify once, with a new product. Then to Shopify when the set changes here | Alankaar                                                           |
| Collection by category                                       | To Shopify at first publish                                                      | Afterwards Shopify                                                 |
| Available quantity at the linked location                    | To Shopify, compare-and-set                                                      | Alankaar                                                           |
| Orders, payments, customers, payouts                         | To Alankaar                                                                      |                                                                    |
| Parcels, tracking, delivered                                 | Both ways                                                                        | One parcel, recognised by its number                               |
| Returns: asked, approved, declined, cancelled, closed        | Both ways                                                                        | What was already done here is never undone                         |
| Refunds and cancellations                                    | Both ways                                                                        | Counted here only after Shopify confirms                           |

Products match by Shopify's variant ID, then by SKU.

### How a change is told from an echo

Each link keeps what Shopify said last time. A value that differs from it was changed in Shopify; a value here that differs from it was changed here. Our own publish updates the note, so its message changes nothing.

- **A product on the website**: a change from Shopify waits in the draft until somebody presses Publish Changes. Until then our published version stays in force, in Shopify too.
- **Taken off in Shopify** (archived or draft): it leaves the website as well. Putting it back is a person's decision.
- **Left out**: gift cards, products that are not active, and shops that do not sell in US dollars.
- **A new product from Shopify** still needs the import compliance check before it goes on the website.

### Why stock goes one way

Every unit here belongs to a lot with a cost, so stock changes only through a receipt, a count or a sale. A number typed into Shopify has none of these, and could be a sale that is already on its way here. Correct stock in Alankaar. The one exception protects you: for a product that came from Shopify, Shopify's number is not touched until its first units are entered here.

### GraphQL, REST and MCP

The app calls Shopify's Admin GraphQL API. REST is legacy at Shopify. Shopify's MCP servers are for AI assistants that help shoppers or developers, not for one backend talking to another. Our own screens and other systems use our REST addresses, such as `POST /products/:id/pull` and `POST /integrations/jobs`.

## Setup

1. In Shopify's Dev Dashboard create an app in the **same organization as the store**. The client ID and secret sign-in works only then.
2. Give it these scopes: `read_products, write_products, read_inventory, write_inventory, read_locations, read_orders, write_orders, read_merchant_managed_fulfillment_orders, write_merchant_managed_fulfillment_orders, read_fulfillments, write_fulfillments, read_returns, write_returns, read_publications, write_publications, read_shopify_payments_payouts, read_customers`. Orders older than 60 days also need `read_all_orders`.
3. Request access to protected customer data (name, email, address, phone), or orders arrive without them.
4. Install it on the store and set `SHOPIFY_SHOP`, `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`.
5. In the store's admin open the Shopify App Store, install **Headless** (free, by Shopify) and create one storefront in it. Products are published only to this channel, so nothing appears in Shopify's own online store. Copy its **private** Storefront token to `SHOPIFY_STOREFRONT_TOKEN` in the settings of the API project. It creates the checkout for a cart on our website.
6. In the app's Order status page settings, or in the text of Shopify's order email, add a "Track your order" link to `https://<your website>/track`.
7. In Alankaar, Shopify page: link the warehouse to a location, then press **Turn on order messages**, then **Bring in products from Shopify**. Press the first one again after an update of this app: it adds only the messages that are missing.

## Buying on our website

1. The website sends variant and quantity. Alankaar checks price, stock and publication, then asks Shopify for a cart with those variants.
2. If Shopify's price differs from ours the customer is not sent on. The product is published again and the customer is asked to try in a minute.
3. The customer pays on Shopify's page. We never see a card.
4. The signed `orders/create` and `orders/paid` messages create the order here. The cart carries our checkout number, so the website shows "Thank you" only after that message, never because the customer came back.
5. Stock goes down once, when the order arrives. If the last piece was sold twice in the same second, the second order arrives with an exception for you to refund.

Without the token a real shop shows "Not for sale yet" on every product. Only a practice shop has the practice checkout.

## Check on a development store first

- The Headless channel, its private token, and that the cart on Shopify's page shows our price.

- Scope names and the protected data request.
- A second publish without `collections` and `files` leaves them as they are.
- Order, partial fulfillment, tracking, refund, cancellation and return.
- Fees and payouts appear only with Shopify Payments.
- A product typed into Shopify arrives here with its photos, a price changed there arrives, and a price changed here goes back.
- A parcel sent from Shopify takes the units off the shelf here once.
- A return approved here is open in Shopify, and the other way round.

## Not covered

- Chargebacks. They are only visible in Shopify.
- Collections and tags changed in Shopify.
- Orders with more than 100 lines, 20 parcels or 50 lines in one parcel.
