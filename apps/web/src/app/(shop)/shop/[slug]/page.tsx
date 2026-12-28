import type { Metadata } from "next";
import { HOUSE_CATEGORIES } from "@alankara/shared/utilities/house";
import { list, listMeta, queryOf } from "@/client/listing";
import { origin, shop } from "@/client/site";
import Data from "@/components/shop/Data";
import { kindsOf, soonOf } from "@/components/shop/goods";
import Listing from "@/components/shop/Listing";
import Soon from "@/components/shop/Soon";
import type { Search } from "@/components/ui";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Search> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params,
    s = await shop(),
    soon = soonOf(s, slug),
    c = s.categories.find((x) => x.slug === slug);
  // Search engines wait until there is something to buy.
  if (soon) return { title: soon.name, robots: { index: false, follow: true } };
  return listMeta(`/shop/${slug}`, queryOf(await searchParams), c?.name ?? "Category", c?.description ?? "");
}
export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params,
    s = await shop(),
    soon = soonOf(s, slug);
  if (soon) {
    const house = HOUSE_CATEGORIES.filter((c) => c.parent === slug);
    return (
      <Soon
        title={soon.name}
        back={HOUSE_CATEGORIES.find((c) => c.slug === soon.parent)}
        kinds={kindsOf(s, true).filter((k) => house.some((c) => c.slug === k.slug))}
      />
    );
  }
  const query = queryOf(await searchParams),
    [d, url] = await Promise.all([list(query, { category: slug }), origin()]);
  return (
    <>
      <Data
        value={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [{ name: "Home", slug: "" }, ...d.crumbs].map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            item: c.slug ? `${url}/shop/${c.slug}` : url,
          })),
        }}
      />
      <Listing path={`/shop/${slug}`} query={query} data={d} title={d.title} />
    </>
  );
}
