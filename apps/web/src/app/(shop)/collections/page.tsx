import type { Metadata } from "next";
import Link from "next/link";
import { shop } from "@/client/site";
import { kindsOf } from "@/components/shop/goods";
import Soon from "@/components/shop/Soon";
export const metadata: Metadata = { title: "Collections", alternates: { canonical: "/collections" } };
export default async function CollectionsPage() {
  const s = await shop(),
    rows = s.collections.filter((c) => c.products > 0);
  if (!rows.length) return <Soon title="Collections" kinds={kindsOf(s, true)} />;
  return (
    <div className="s-in s-page">
      <h1>Collections</h1>
      <ul className="arrange-plain">
        {rows.map((c) => (
          <li key={c.id}>
            <h2>
              <Link href={`/collections/${c.slug}`}>{c.name}</Link>
            </h2>
            <p className="soft">{c.description || `${c.products} ${c.products === 1 ? "product" : "products"}`}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
