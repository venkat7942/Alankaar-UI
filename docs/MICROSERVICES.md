# Moving to separate services

Today everything is in one repository, and the parts can be taken out one at a time. This page says where the cuts are, what to move first and what to leave together.

## The parts

| Service   | Repository           | What it holds today                                             | Ready to move                                                          |
| --------- | -------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Screens   | `alankaar-web`       | `apps/web`                                                      | Yes. It is deployed on its own and speaks only to the API              |
| Shopify   | `alankaar-shopify`   | `integrations/shopify`, `integrations/checkout/shopify.ts`      | Yes. Everything goes through one file, `integrations/shopify/index.ts` |
| Core      | `alankaar-core`      | Products, purchasing, stock, orders, returns, costs             | Stays the center                                                       |
| Assistant | `alankaar-assistant` | `services/assistant`, `integrations/ai`                         | Later. It calls the services directly and has to use the API first     |
| Contracts | `alankaar-contracts` | `packages/shared`, `integrations/types.ts`, `docs/openapi.json` | Together with the first move                                           |

**Keep purchasing, stock, orders and costs together.** One sale changes the order, the reservation, the lot and the register for Books in a single transaction. In separate databases that promise is lost, and units could be sold twice.

## What makes the move possible

- **One door.** Only `integrations/shopify/index.ts` is imported from outside its folder, and nothing in the folder imports the database, a service or a controller. A test fails when somebody breaks this (`tests/unit/boundaries.test.ts`).
- **A contract.** `SalesChannel` and `CheckoutProvider` in `integrations/types.ts` speak about orders and parcels, in cents, with no Shopify words.
- **A queue.** Changes for Shopify wait in `outbox` and are sent after the transaction. The core already expects the other side to be slow or away.
- **Repeats are harmless.** Every message and change has a key, so sending it again over a network does nothing twice.

## Moving Shopify out

1. Create `alankaar-contracts` and publish `packages/shared` and `types.ts` as a private package.
2. Create `alankaar-shopify` with the folder, its tests and the simulated Shopify. Give each method of `SalesChannel` an address, such as `POST /products/publish` and `GET /orders/:id`.
3. Move the Shopify keys to the new project. The core gets one address and one secret in their place.
4. Point Shopify's messages at the new service. It checks the signature and passes the reference on to the core, signed.
5. In the core, replace what `integrations/shopify/index.ts` exports with a client that calls the new service. **No other file changes.**
6. Run both against the development store, then delete the old folder.

The links between our products and Shopify's (`integration_mappings`) stay in the core, because they are saved in the same transactions as the products. So the Shopify service needs no database.

## Moving the screens out

Copy `apps/web` with its history (`git filter-repo --path apps/web`), take `@alankara/shared` from the package, and change the root folder of the Vercel project. The browser tests need both apps, so they go with the screens and start a published version of the API.

## When

A service of its own costs a deployment, keys, monitoring and a contract that can no longer change in one commit. Move a part when it has its own team, its own pace or its own load. Shopify first, because it is the cleanest cut and the one most likely to be joined by a second sales channel.
