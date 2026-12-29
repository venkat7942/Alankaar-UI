/**
 * Writes the coming pieces of `showcase.ts` as input for Shopify's `productSet`, one JSON line each. It sends nothing.
 *   npx tsx shopify/products.mjs <public address of the pictures>
 */
import { HOUSE_CATEGORIES } from "../packages/shared/src/utilities/house.ts";
import { PICTURE_NOTE, SHOWCASE } from "../packages/shared/src/utilities/showcase.ts";
const base = process.argv[2] ?? "",
  file = (p, c) => ({
    originalSource: c.picture.startsWith("/") ? base + c.picture : c.picture,
    alt: `${p.name}${c.name ? `, ${c.name}` : ""}. ${PICTURE_NOTE[p.kind]}.`,
    contentType: "IMAGE",
  });
for (const p of SHOWCASE) {
  const parent = HOUSE_CATEGORIES.find((c) => c.slug === p.category)?.parent,
    choices = p.colors ?? [{ name: "", picture: p.picture }],
    price = { price: String(p.price ?? 0), ...(p.was && { compareAtPrice: String(p.was) }) };
  console.log(
    JSON.stringify({
      title: p.name,
      handle: p.slug,
      descriptionHtml: `<p>${p.text}</p>${p.credit ? `<p>Picture: ${p.credit} It is an example, and not for sale.</p>` : ""}`,
      status: "ACTIVE",
      tags: ["coming-soon", p.category, ...(parent ? [parent] : [])],
      metafields: [
        { namespace: "alankaar", key: "picture_note", type: "single_line_text_field", value: PICTURE_NOTE[p.kind] },
      ],
      files: choices.map((c) => file(p, c)),
      productOptions: [
        p.colors
          ? { name: "Color", values: p.colors.map((c) => ({ name: c.name })) }
          : { name: "Title", values: [{ name: "Default Title" }] },
      ],
      variants: choices.map((c) => ({
        optionValues: [
          p.colors ? { optionName: "Color", name: c.name } : { optionName: "Title", name: "Default Title" },
        ],
        ...price,
        inventoryPolicy: "DENY",
        inventoryItem: { tracked: true },
        ...(p.colors && { file: file(p, c) }),
      })),
    }),
  );
}
