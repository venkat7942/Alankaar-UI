import Link from "next/link";
import Kinds from "./Kinds";
import type { Kind } from "./goods";
import OrnamentalDivider from "./OrnamentalDivider";
import { KIND_PICTURES } from "./pictures";

/** The page of a category, or of the whole shop, with nothing to buy in it yet. */
export default function Soon({
  title,
  kinds,
  slug = "",
  back,
}: {
  title: string;
  kinds: Kind[];
  slug?: string;
  back?: { name: string; slug: string };
}) {
  const picture = !kinds.length && KIND_PICTURES[slug];
  return (
    <div className="s-in s-page">
      <nav aria-label="Breadcrumb" className="s-crumbs">
        <Link href="/">Home</Link>
        {back && <Link href={`/shop/${back.slug}`}>{back.name}</Link>}
      </nav>
      <div className="s-center">
        <OrnamentalDivider />
        <p className="s-eyebrow">Coming soon</p>
        <h1>{title}</h1>
        <p className="s-muted">
          Our first pieces are being added now. Until then, look at the <Link href="/gallery">jewellery we love</Link>.
        </p>
      </div>
      {picture && (
        <span className="s-photo s-alone">
          <img src={picture} alt="" />
        </span>
      )}
      {kinds.length > 0 && <Kinds kinds={kinds} />}
      {(picture || kinds.some((k) => k.soon && k.image)) && (
        <p className="s-fine s-center">These pictures show our designs, not products for sale.</p>
      )}
    </div>
  );
}
