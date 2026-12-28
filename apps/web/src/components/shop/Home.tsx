import Link from "next/link";
import type { Answer } from "@alankara/shared/dto/answers";
import type { SiteCard } from "@alankara/shared/dto/site";
import { HOUSE_HOME } from "@alankara/shared/utilities/house";
import { Cards } from "./Card";
import Gallery, { PICTURES } from "./Gallery";
import Pending from "./Pending";
import { EARRINGS } from "./pictures";

type Shop = Answer<"/site/shop">;
type Section = Answer<"/site/home">["sections"][number];
type Part = { s: Section; shop: Shop; first?: boolean };

/** What a link of this website leads to, when that is a category or a collection with something in it. */
const behind = (shop: Shop, link: string) => {
  const [, kind, slug] = link.split("/");
  return (kind === "shop" ? shop.categories : kind === "collections" ? shop.collections : []).find(
    (x) => x.slug === slug && x.products > 0,
  );
};
function Heading({ s, first }: { s: Section; first?: boolean }) {
  const Title = first ? "h1" : "h2";
  return (
    <>
      {s.eyebrow && <p className="s-eyebrow">{s.eyebrow}</p>}
      <Title>{s.title}</Title>
    </>
  );
}
const Go = ({ s }: { s: Section }) =>
  s.button && s.link ? (
    <Link className="btn s-gold" href={s.link}>
      {s.button}
    </Link>
  ) : null;
function Hero({ s, shop, first }: Part) {
  const image = s.image || behind(shop, s.link)?.image;
  return (
    <section className="s-hero">
      <div className="s-words">
        <Heading s={s} first={first} />
        {s.text && <p className="pre">{s.text}</p>}
        <Go s={s} />
      </div>
      <figure>
        {image ? (
          <img src={image} alt="" fetchPriority={first ? "high" : undefined} />
        ) : (
          <>
            <img
              src={`/shop/${EARRINGS.name}-960.webp`}
              srcSet={`/shop/${EARRINGS.name}-560.webp 560w, /shop/${EARRINGS.name}-960.webp 960w`}
              sizes="(min-width: 700px) 54vw, 100vw"
              alt={EARRINGS.alt}
              width={EARRINGS.width}
              height={EARRINGS.height}
              fetchPriority={first ? "high" : undefined}
            />
            <figcaption>{EARRINGS.caption}</figcaption>
          </>
        )}
      </figure>
    </section>
  );
}
function Kinds({ s, shop, first }: Part) {
  // The sub-categories stand for their category, so each tile leads to one kind of goods.
  const full = shop.categories.filter((c) => c.products > 0),
    kinds = full
      .filter((c) => !c.parent_id)
      .flatMap((c) => {
        const inside = full.filter((x) => x.parent_id === c.id);
        return inside.length ? inside : [c];
      });
  if (!kinds.length) return null;
  return (
    <section className="s-in s-part s-center">
      <Heading s={s} first={first} />
      {s.text && <p className="s-muted">{s.text}</p>}
      <ul className="s-kinds">
        {kinds.map((c) => (
          <li key={c.id}>
            <Link href={`/shop/${c.slug}`}>
              <span className="s-photo">{c.image ? <img src={c.image} alt="" loading="lazy" /> : <Pending />}</span>
              <span className="s-kind">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
function Band({ s, shop, first }: Part) {
  const image = s.image || behind(shop, s.link)?.image;
  if (!image)
    return (
      <section className="s-in s-part s-center">
        <Heading s={s} first={first} />
        {s.text && <p className="pre s-say">{s.text}</p>}
        <Go s={s} />
      </section>
    );
  return (
    <section className="s-dark">
      <div>
        <Heading s={s} first={first} />
        {s.text && <p className="pre">{s.text}</p>}
        <Go s={s} />
      </div>
      <img src={image} alt="" loading={first ? undefined : "lazy"} />
    </section>
  );
}
const Row = ({ s, first }: Part) => (
  <section className="s-in s-part">
    <div className="s-center">
      <Heading s={s} first={first} />
    </div>
    <Cards products={s.products.slice(0, 4)} />
    {s.kind === "collection" && (
      <p className="s-center">
        <Link href={`/collections/${s.collection}`}>
          See all<span className="s-unseen"> of {s.title}</span>
        </Link>
      </p>
    )}
  </section>
);
function Occasions({ s, shop, first }: Part) {
  const rows = shop.collections.filter((c) => c.featured && c.products > 0).slice(0, 3);
  if (!rows.length) return null;
  return (
    <section className="s-in s-part s-center">
      <Heading s={s} first={first} />
      <ul className="s-edits">
        {rows.map((c) => (
          <li key={c.id}>
            <Link href={`/collections/${c.slug}`}>
              {c.image ? <img src={c.image} alt="" loading="lazy" /> : <Pending />}
              <span className="s-kind">{c.name}</span>
              Explore collection →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
/** Eight of the owner's photos, two of each main kind, and the way to all of them. */
const LOVED = ["023", "054", "038", "020", "012", "046", "032", "019"];
const Loved = () => (
  <section className="s-in s-part">
    <div className="s-center">
      <h2>Jewellery we love</h2>
      <p className="s-muted">From museums and collections, not for sale here.</p>
    </div>
    <Gallery pictures={LOVED.flatMap((f) => PICTURES.filter((p) => p.file === f))} />
    <p className="s-center">
      <Link href="/gallery">See all {PICTURES.length} photos</Link>
    </p>
  </section>
);
const PARTS = {
  banner: Hero,
  categories: Kinds,
  text: Band,
  collection: Row,
  featured: Row,
  collections: Occasions,
};
/** The home page of the house, for a shop that has published none: only what leads somewhere, with real products. */
const house = (shop: Shop, products: SiteCard[]): Section[] =>
  HOUSE_HOME.flatMap((s): Section[] => {
    if (s.kind === "featured") return products.length ? [{ ...s, products }] : [];
    if (s.kind === "text" && !behind(shop, s.link)) return [];
    if (s.kind !== "banner") return [{ ...s, products: [] }];
    if (!products.length)
      return [{ ...s, products, button: "", text: "Our first pieces are being added now. Please come back soon." }];
    return [{ ...s, products, link: behind(shop, s.link) ? s.link : "/shop" }];
  });
/** The home page, from the sections in the Website Manager. */
export default function Home({
  shop,
  sections,
  products = [],
}: {
  shop: Shop;
  sections: Section[];
  products?: SiteCard[];
}) {
  const shown = sections.length ? sections : house(shop, products),
    // A page has one main heading. When a section without words opens it, the name of the shop is that heading.
    opens = shown[0]?.kind === "banner" || shown[0]?.kind === "text";
  return (
    <>
      {!opens && <h1 className="s-unseen">{shop.name}</h1>}
      {shown.map((s, i) => {
        const View = PARTS[s.kind];
        return <View key={s.id} s={s} shop={shop} first={opens && !i} />;
      })}
      {!sections.length && <Loved />}
    </>
  );
}
