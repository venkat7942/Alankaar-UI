import Link from "next/link";
import type { SiteCard } from "@alankara/shared/dto/site";
import { Cards } from "./Card";
import type { Kind } from "./goods";
import Kinds from "./Kinds";
import OrnamentalDivider from "./OrnamentalDivider";

/** One collection of the home page: its products, or what it will hold while there are none. */
export default function CollectionShowcase({
  eyebrow,
  title,
  text,
  link,
  products = [],
  kinds = [],
  light,
}: {
  eyebrow: string;
  title: string;
  text: string;
  link: string;
  products?: SiteCard[];
  kinds?: Kind[];
  light?: boolean;
}) {
  return (
    <section className={`s-part ${light ? "s-ivory" : ""}`}>
      <div className="s-in s-center">
        <OrnamentalDivider />
        <p className="s-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p className="s-muted">{text}</p>
        {products.length ? <Cards products={products.slice(0, 4)} /> : <Kinds kinds={kinds} />}
        {!products.length && kinds.some((k) => k.soon && k.image) && (
          <p className="s-fine">Pictures marked “Coming soon” show our designs, not products for sale.</p>
        )}
        <p className="s-all">
          <Link className="btn plain" href={link}>
            See all<span className="s-unseen"> of {title}</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
