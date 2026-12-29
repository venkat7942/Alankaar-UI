/**
 * Builds the Shopify theme into the folder you name. Colors, layout, motion and pictures are copied from the website,
 * so the two look the same. Never edit the result: change the website or `shopify/theme`, then build again.
 *   node shopify/build.mjs ../theme
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url)),
  out = resolve(process.argv[2] ?? join(root, "shopify/dist")),
  assets = join(out, "assets"),
  web = join(root, "apps/web"),
  esbuild = createRequire(import.meta.url)("esbuild"),
  read = (p) => readFileSync(join(root, p), "utf8");
// Everything but the history of the folder is made again.
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (f !== ".git") rmSync(join(out, f), { recursive: true });
cpSync(join(root, "shopify/theme"), out, { recursive: true });
mkdirSync(assets, { recursive: true });
// Shopify keeps all assets in one folder: hero/temple-haram.webp becomes hero-temple-haram.webp.
const pictures = join(web, "public/images/alankara");
for (const dir of ["hero", "backgrounds", "ornaments", "kinds"])
  for (const f of readdirSync(join(pictures, dir))) cpSync(join(pictures, dir, f), join(assets, `${dir}-${f}`));
cpSync(join(web, "src/app/icon.svg"), join(assets, "icon.svg"));
// The fonts of the website, without the ones for other scripts.
let fonts = "";
for (const sheet of [
  "@fontsource/tiro-telugu/400.css",
  "@fontsource-variable/anek-telugu/index.css",
  "@fontsource/amita/400.css",
  "@fontsource/great-vibes/400.css",
  "@fontsource/marcellus/400.css",
])
  for (const face of read(`node_modules/${sheet}`).match(/@font-face\s*{[^}]+}/g)) {
    const file = face.match(/files\/([\w-]+\.woff2)/)[1];
    if (!/-latin(-ext)?-/.test(file)) continue;
    cpSync(join(root, "node_modules", sheet.replace(/\/[^/]+$/, ""), "files", file), join(assets, file));
    fonts += `${face.replace(/src:[^;]+;/, `src: url("{{ '${file}' | asset_url }}") format("woff2");`)}\n`;
  }
const behind = {};
const css = [
  "apps/web/src/app/globals.css",
  ...["shop", "royal", "motion"].map((x) => `apps/web/src/components/shop/${x}.css`),
  "shopify/shopify.css",
]
  .map(read)
  .join("\n")
  // Only Liquid knows the address of an asset, so the pictures come as variables from the snippet below.
  .replace(/url\("\/images\/alankara\/(\w+)\/([^".]+)\.(\w+)"\)/g, (_, dir, name, kind) => {
    behind[`--${dir}-${name}`] = `${dir}-${name}.${kind}`;
    return `var(--${dir}-${name})`;
  });
writeFileSync(
  join(out, "snippets/fonts.liquid"),
  `{% comment %} Made by shopify/build.mjs. The fonts of the website, all under the SIL Open Font License. {% endcomment %}\n<link rel="preload" as="font" href="{{ 'amita-latin-400-normal.woff2' | asset_url }}" type="font/woff2" crossorigin>\n<style>\n${fonts}:root {\n${Object.entries(
    behind,
  )
    .map(([k, f]) => `  ${k}: url("{{ '${f}' | asset_url }}");\n`)
    .join("")}}\n</style>\n`,
);
writeFileSync(join(assets, "shop.css"), (await esbuild.transform(css, { loader: "css", minify: true })).code);
await esbuild.build({
  entryPoints: [join(root, "shopify/client.ts")],
  outfile: join(assets, "shop.js"),
  bundle: true,
  minify: true,
  target: "es2022",
});
writeFileSync(
  join(out, "README.md"),
  "# Alankaar Royal\n\nThe Shopify theme of Alankaar. This branch is made by `node shopify/build.mjs` from the main code, so do not edit it here.\n",
);
console.log(`Theme built: ${readdirSync(assets).length} assets in ${out}`);
