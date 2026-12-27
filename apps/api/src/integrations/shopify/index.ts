/**
 * The one door to Shopify. Everything behind it knows Shopify and nothing of our database or rules, so it can move to
 * a service of its own: replace `shopify` with a client that makes the same calls over the network.
 * See docs/MICROSERVICES.md. A test keeps other code from reaching past this file.
 */
export { CHECKOUT_KEY, shopify, verifyWebhook } from "./adapter";
