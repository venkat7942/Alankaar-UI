import type { Metadata, Viewport } from "next";
import { origin, shop } from "@/client/site";
import Frame from "@/components/shop/Frame";
import Helper from "@/components/shop/Helper";

export const viewport: Viewport = { themeColor: "#280405" };
export async function generateMetadata(): Promise<Metadata> {
  const s = await shop(),
    text = "Temple jewellery, traditional wear and divine essentials from the workshops of India.";
  return {
    metadataBase: new URL(await origin()),
    title: { default: `${s.name}: ${text}`, template: `%s | ${s.name}` },
    description: text,
    // A practice shop must never be found by a search engine.
    robots: s.practice ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { siteName: s.name, type: "website", locale: "en_US" },
  };
}
export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const s = await shop();
  return (
    <>
      <Frame shop={s}>{children}</Frame>
      {s.assistant && <Helper />}
    </>
  );
}
