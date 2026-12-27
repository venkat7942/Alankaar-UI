# Daily operations: guide and checklist for the administrator

You never have to remember the order of the work. The dashboard says what waits, and every record has a **What's next** panel with one button. It suggests and never acts by itself.

![Dashboard](img/01-dashboard.png)

## The day

**Morning, about ten minutes**

- [ ] Open the **Dashboard**. Go down "Recommended next steps" from the top. Each button opens exactly the records it counted.
- [ ] Orders to pick: open one, press **Start picking**.
- [ ] Returns and wishes to cancel: decide each one. Nothing is refunded without your click.
- [ ] Suppliers' answers, bills that differ from the order, disputes.

**When parcels leave**

- [ ] **Picked, start packing**, then **Parcel is packed**.
- [ ] Type the carrier and tracking number, press **Mark as shipped**. Stock goes down now, once.
- [ ] When the carrier shows it delivered, press **Mark delivered**, then **Close order**.

**Before goods leave India**

- [ ] The customs broker answered: one line for each customs code in Settings, Duty. The shipment then shows the expected duty.
- [ ] On the shipment, **Make the commercial invoice** and **Make the packing list**. The supplier sees the same two buttons. Check every line, sign, upload the signed copy.
- [ ] **Record review**: tick each point you checked. The goods cannot be released before all are ticked.

**When goods arrive**

- [ ] **Receive goods**: count what is good, damaged and missing. Only good units become sellable.
- [ ] **Print a label for every good piece**, stick them on, and put the pieces on their shelf.
- [ ] Damaged or missing units: press **Open a dispute**, the suggested step.
- [ ] Add freight and customs, then press **Finalize landed cost**. Set the price after that.

**Evening**

- [ ] Dashboard, dates **Today**: orders, sales, profit.
- [ ] Shopify, Messages, and Settings, Books sync: nothing failed or waiting too long.
- [ ] Low stock: **Order more** opens an order with supplier and amount filled in.

**Once a week**

- [ ] Reports, Business readiness, **Run readiness check**. It changes nothing. Work through what failed with **Fix now**.
- [ ] Settings, Business: today's exchange rate for INR.
- [ ] Count one shelf: Inventory, Counts, **Count a shelf**. Look at the differences, then **Finish the count**.

**Once a month**

- [ ] Supplier bills all paid or on a schedule. Export the orders for your accountant.
- [ ] People and API keys: turn off what is not used.

## How do I

| I want to                              | Go to                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| Sell something new                     | Dashboard, **Add product**. Eight steps, then **Approve & Publish**                        |
| Change a product customers already see | Open it, **Edit**. Customers see the change after **Publish Changes**                      |
| Take a product away                    | Product, More actions, **Unpublish**. Old orders keep it                                   |
| Record a purchase made in a shop       | Dashboard, **Quick purchase**. Photo of the bill, lines, what you paid                     |
| Get the warehouse ready                | Settings, Warehouses. The list says what is missing and opens the right page               |
| Print barcode labels                   | Product (one kind), shipment (every good piece) or Settings, Warehouses (shelves)          |
| Buy from a supplier                    | Dashboard, **Create purchase order**                                                       |
| Record a payment                       | The purchase order or the bill. The app only writes it down, it never moves money          |
| See if a product pays                  | Inventory, Pricing: cost, price, what is left after fees and shipping                      |
| Change the first page of the website   | Inventory, Website, Home page. **Preview**, then **Publish changes**                       |
| Add a color, a fabric or a new field   | Settings, Configurations, Fields                                                           |
| Give someone access                    | Settings, Business, People                                                                 |
| Ask in your own words                  | The box on the dashboard or the **Assistant** button. Every change shows a card to confirm |

## When something goes wrong

| You see                                 | Do                                                                                                 |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| A step is grey                          | Read the line beside it. It names what is missing and links to it                                  |
| "This was changed in another tab"       | Nothing was overwritten. What you typed is still there: copy it, reload, and make the change again |
| A message to Shopify or Books failed    | Shopify, Messages or Settings, Books sync: **Try again**. The same message never counts twice      |
| An order with a stock problem           | Open it: wait for goods, or refund                                                                 |
| "The server did not answer"             | Your text is still in the form. Reload in another tab to see whether it was saved, then try again  |
| A customer lost the link to their order | They enter number and email on **Track an order** and get a new link by email                      |
