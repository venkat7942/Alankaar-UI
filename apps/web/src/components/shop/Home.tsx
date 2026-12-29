import Link from "next/link";
import type { Answer } from "@alankara/shared/dto/answers";
import { HOUSE_HOME } from "@alankara/shared/utilities/house";
import { Cards } from "./Card";
import HouseHome, { type Goods } from "./HouseHome";
import Kinds from "./Kinds";
import { kindsOf } from "./goods";
import OrnamentalDivider from "./OrnamentalDivider";
import Pending from "./Pending";
import { HOUSE_PICTURES } from "./pictures";
import RoyalHeroCarousel from "./RoyalHeroCarousel";
import type { Slide } from "./RoyalHeroSlide";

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
    <Link className="btn" href={s.link}>
      {s.button}
    </Link>
  ) : null;
/** A banner as a slide: its own picture, or the one of the house, or the first photo behind its link. */
const slideOf = (shop: Shop, s: Section): Slide => {
  const own = s.image ? { src: s.image, alt: "", width: 0, height: 0 } : undefined,
    house = own ? undefined : HOUSE_PICTURES[s.id],
    goods = behind(shop, s.link)?.image;
  return {
    ...s,
    picture: own ?? house ?? (goods ? { src: goods, alt: "", width: 0, height: 0 } : undefined),
    concept: !!house,
  };
};
function Categories({ s, shop, first }: Part) {
  const kinds = kindsOf(shop, false);
  if (!kinds.length) return null;
  return (
    <section className="s-part s-ivory">
      <div className="s-in s-center">
        <OrnamentalDivider />
        <Heading s={s} first={first} />
        {s.text && <p className="s-muted">{s.text}</p>}
        <Kinds kinds={kinds} />
      </div>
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
  <section className="s-part s-ivory">
    <div className="s-in">
      <div className="s-center">
        <OrnamentalDivider />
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
    </div>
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
const PARTS = {
  categories: Categories,
  text: Band,
  collection: Row,
  featured: Row,
  collections: Occasions,
};
/** The home page, from the sections in the Website Manager. Banners that follow each other are slides of one hero. */
export default function Home({ shop, sections, goods }: { shop: Shop; sections: Section[]; goods?: Goods }) {
  if (!sections.length && goods) {
    const none = !shop.categories.some((c) => c.products > 0);
    return (
      <>
        <RoyalHeroCarousel
          main
          slides={HOUSE_HOME.filter((s) => s.kind === "banner").map((s, i) =>
            slideOf(shop, {
              ...s,
              products: [],
              text: none && !i ? `${s.text}\nOur first pieces are being added now.` : s.text,
            }),
          )}
        />
        <HouseHome shop={shop} goods={goods} />
      </>
    );
  }
  // A page has one main heading. When a section without words opens it, the name of the shop is that heading.
  const opens = sections[0]?.kind === "banner" || sections[0]?.kind === "text",
    parts: (Section | Section[])[] = [];
  for (const s of sections) {
    const last = parts.at(-1);
    if (s.kind !== "banner") parts.push(s);
    else if (Array.isArray(last)) last.push(s);
    else parts.push([s]);
  }
  return (
    <>
      {!opens && <h1 className="s-unseen">{shop.name}</h1>}
      {parts.map((s, i) => {
        if (Array.isArray(s))
          return <RoyalHeroCarousel key={s[0]!.id} main={opens && !i} slides={s.map((x) => slideOf(shop, x))} />;
        const View = PARTS[s.kind as keyof typeof PARTS];
        return <View key={s.id} s={s} shop={shop} first={opens && !i} />;
      })}
    </>
  );
}
