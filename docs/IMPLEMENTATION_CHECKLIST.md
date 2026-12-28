# Implementation checklist

The state of the premium shop, against the brief of 27 December 2026. Words used: Not started, In progress, Implemented, Tested, Blocked, Merchant action required.

**Tested** means a check ran and passed. "Simulated" means the other side was our stand-in for Shopify, not a real store.

| Phase | Work                                                           | State                    | Proof or reason                                                        |
| ----- | -------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------- |
| 0     | Current systems and features                                   | Tested                   | `DISCOVERY.md`, 3 to 5                                                 |
| 0     | Reference sites                                                | Implemented              | `REFERENCE_SITE_ANALYSIS.md`. Its unseen parts are named               |
| 0     | Gap analysis and plan                                          | Implemented              | `DISCOVERY.md`, 6 and 9                                                |
| 0     | Architecture: Next.js shop, Shopify payment                    | Implemented              | `ARCHITECTURE.md`                                                      |
| 0     | Architecture: owner of the catalog                             | Merchant action required | A or B                                                                 |
| 0     | Fault: live database lacks a file                              | Merchant action required | Needs a yes                                                            |
| 1     | Tokens, logo family, 14 category icons                         | Not started              |                                                                        |
| 1     | Temple hero, movement, still version                           | Not started              |                                                                        |
| 1     | Header, mega menu, phone bar, footer                           | Not started              |                                                                        |
| 1     | Home sections, edited in the admin                             | In progress              | 5 kinds exist                                                          |
| 1     | Deploy stops when a database file is missing                   | Not started              |                                                                        |
| 2     | 14 main and 121 sub categories                                 | Not started              | 6 and 33 others exist                                                  |
| 2     | New categories without a deployment                            | Implemented              | Admin, Categories. The tests cover changes and refusals, not a new one |
| 2     | Tree, menu and fields in Shopify                               | Not started              | Waits for A or B                                                       |
| 2     | Import by file, many photos, many changes                      | Not started              |                                                                        |
| 3     | Listing: filters, sort, pages                                  | Tested                   | Existing browser tests                                                 |
| 3     | Product page: choices, stock, buy now, last seen               | Tested                   | Existing browser tests                                                 |
| 3     | Zoom, compare, quick view, quick add, cart drawer, suggestions | Not started              |                                                                        |
| 3     | Wishlist in the browser                                        | Implemented              | Kept across devices only with accounts                                 |
| 4     | Cart to Shopify's payment page                                 | Tested                   | Simulated only                                                         |
| 4     | Payment, refused card, tax, shipping, discount                 | Blocked                  | Six secrets of the test copy                                           |
| 4     | Customer accounts                                              | Not started              |                                                                        |
| 5     | Orders, parcels, returns, refunds, stock                       | Tested                   | Simulated only                                                         |
| 5     | Emails to customers                                            | Blocked                  | Email service                                                          |
| 5     | Newsletter, reviews, back in stock, WhatsApp                   | Not started              |                                                                        |
| 6     | Policies                                                       | Merchant action required | Drafts come first                                                      |
| 6     | Consent, Analytics, Merchant Center, Pixel                     | Not started              |                                                                        |
| 6     | Core Web Vitals, WCAG 2.2 AA, launch list                      | Not started              |                                                                        |
