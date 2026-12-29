import type { Metadata } from "next";
import { list } from "@/client/listing";
import { origin, shop, site } from "@/client/site";
import Data from "@/components/shop/Data";
import Home from "@/components/shop/Home";
import type { Goods } from "@/components/shop/HouseHome";
import { coming } from "@/components/shop/showcase";
export const metadata: Metadata = { alternates: { canonical: "/" } };
/** The products of each part of the home page of the house. Only what has something in it is asked for. */
async function goodsOf(s: Awaited<ReturnType<typeof shop>>): Promise<Goods> {
  const some = s.categories.some((c) => c.products > 0);
  // Before the first product the coming pieces stand here, each with its label.
  if (!some) {
    const of = (category: string) => coming(category).slice(0, 8);
    return {
      "temple-jewellery": of("temple-jewellery"),
      "all-traditional-wear": of("all-traditional-wear"),
      "divine-essentials": [...of("brass-deepams"), ...of("idols"), ...of("home-temple")],
      "royal-watches": of("royal-watches"),
      "bracelets-bangles": of("bracelets-bangles"),
      "festive-gifts": of("festive-gifts"),
      newest: [],
      loved: [],
      sale: [],
    };
  }
  const ask = async (on: boolean, query: string, fixed?: Record<string, string>) =>
      on ? (await list(query, fixed)).products : [],
    of = (category: string) =>
      ask(
        s.categories.some((c) => c.slug === category && c.products > 0),
        "",
        { category },
      );
  const [temple, wear, divine, watches, bangles, gifts, newest, loved, sale] = await Promise.all([
    of("temple-jewellery"),
    of("all-traditional-wear"),
    of("divine-essentials"),
    of("royal-watches"),
    of("bracelets-bangles"),
    of("festive-gifts"),
    ask(some, "sort=newest"),
    ask(
      s.collections.some((c) => c.slug === "best-sellers" && c.products > 0),
      "",
      { collection: "best-sellers" },
    ),
    ask(some, "sale=1"),
  ]);
  return {
    "temple-jewellery": temple,
    "all-traditional-wear": wear,
    "divine-essentials": divine,
    "royal-watches": watches,
    "bracelets-bangles": bangles,
    "festive-gifts": gifts,
    newest,
    loved,
    sale,
  };
}
export default async function HomePage() {
  const [s, { sections }, url] = await Promise.all([shop(), site("/site/home"), origin()]),
    goods = sections.length ? undefined : await goodsOf(s);
  return (
    <>
      <Data
        value={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: s.name,
          url,
          ...(s.email && { email: s.email }),
          ...(s.phone && { telephone: s.phone }),
          ...(s.footer.social.length && { sameAs: s.footer.social.map((x) => x.link) }),
        }}
      />
      <Home shop={s} sections={sections} goods={goods} />
    </>
  );
}
