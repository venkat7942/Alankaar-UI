import Link from "next/link";
import Kinds from "./Kinds";
import type { Kind } from "./goods";

/** The page of a category, or of the whole shop, with nothing to buy in it yet. */
const Soon = ({ title, kinds, back }: { title: string; kinds: Kind[]; back?: { name: string; slug: string } }) => (
  <div className="s-in s-page">
    <nav aria-label="Breadcrumb" className="s-crumbs">
      <Link href="/">Home</Link>
      {back && <Link href={`/shop/${back.slug}`}>{back.name}</Link>}
    </nav>
    <div className="s-center">
      <p className="s-eyebrow">Coming soon</p>
      <h1>{title}</h1>
      <p className="s-muted">
        Our first pieces are being added now. Until then, look at the <Link href="/gallery">jewellery we love</Link>.
      </p>
    </div>
    {kinds.length > 0 && <Kinds kinds={kinds} />}
  </div>
);
export default Soon;
