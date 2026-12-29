import type { Metadata } from "next";
import { list, listMeta, queryOf } from "@/client/listing";
import { shop } from "@/client/site";
import { kindsOf } from "@/components/shop/goods";
import Listing from "@/components/shop/Listing";
import { coming } from "@/components/shop/showcase";
import Soon from "@/components/shop/Soon";
import type { Search } from "@/components/ui";
type Props = { searchParams: Promise<Search> };
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return listMeta("/shop", queryOf(await searchParams), "Shop All Treasures", "");
}
export default async function AllProducts({ searchParams }: Props) {
  const query = queryOf(await searchParams),
    [d, s] = await Promise.all([list(query), shop()]);
  if (!query && !d.total) return <Soon title="Shop All Treasures" kinds={kindsOf(s, true)} products={coming()} />;
  return <Listing path="/shop" query={query} data={d} title="Shop All Treasures" />;
}
