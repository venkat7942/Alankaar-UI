import Link from "next/link";
import type { Answer } from "@alankara/shared/dto/answers";
import type { SiteCard } from "@alankara/shared/dto/site";
import { CLEARANCE } from "@alankara/shared/utilities/house";
import CollectionShowcase from "./CollectionShowcase";
import Gallery, { PICTURES } from "./Gallery";
import { insideOf, kindsOf } from "./goods";
import Kinds from "./Kinds";
import Lotus from "./Lotus";
import OrnamentalDivider from "./OrnamentalDivider";
import { HOUSE_PICTURES, PORTRAIT } from "./pictures";
import TempleArch from "./TempleArch";

type Shop = Answer<"/site/shop">;
/** What the home page of the house shows, by category or list. An empty one stands with what it will hold. */
export type Goods = Record<
  | "temple-jewellery"
  | "all-traditional-wear"
  | "divine-essentials"
  | "royal-watches"
  | "bracelets-bangles"
  | "festive-gifts"
  | "newest"
  | "loved"
  | "sale",
  SiteCard[]
>;
/** Four of the owner's museum photos, one of each main kind. */
const LOVED = ["023", "054", "038", "019"];
const Band = ({
  picture,
  eyebrow,
  title,
  text,
  button,
  link,
  turned,
}: {
  picture: (typeof HOUSE_PICTURES)[string];
  eyebrow: string;
  title: string;
  text: string;
  button: string;
  link: string;
  turned?: boolean;
}) => (
  <section className={`s-band ${turned ? "turned" : ""}`}>
    <TempleArch picture={picture}>Design picture. Not a product for sale.</TempleArch>
    <div className="s-words">
      <p className="s-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="btn" href={link}>
        {button}
      </Link>
    </div>
  </section>
);
/** Small panels for the lists that have nothing in them yet. */
const Panels = ({ panels }: { panels: { title: string; text: string; link: string; button: string }[] }) => (
  <ul className="s-panels">
    {panels.map((p) => (
      <li key={p.title}>
        <Lotus />
        <h2>{p.title}</h2>
        <p>{p.text}</p>
        <Link href={p.link}>{p.button}</Link>
      </li>
    ))}
  </ul>
);
/** The home page below the hero, until the owner publishes one in the Website Manager. */
export default function HouseHome({ shop, goods }: { shop: Shop; goods: Goods }) {
  const lists = [
      {
        of: "royal-watches" as const,
        eyebrow: "Time, dressed in gold",
        title: "Royal Watches",
        text: "Watches with the look of antique bracelets.",
        link: "/shop/royal-watches",
        button: "See Royal Watches",
      },
      {
        of: "festive-gifts" as const,
        eyebrow: "Given with both hands",
        title: "Festive Gifts",
        text: "Hampers and return gifts for weddings, housewarmings and festivals.",
        link: "/shop/festive-gifts",
        button: "See Festive Gifts",
      },
      {
        of: "newest" as const,
        eyebrow: "Just unpacked",
        title: "New Arrivals",
        text: "The newest pieces stand here as soon as they reach us.",
        link: "/shop?sort=newest",
        button: "See what is new",
      },
      {
        of: "loved" as const,
        eyebrow: "Chosen again and again",
        title: "Best Sellers",
        text: "Our customers decide what stands here.",
        link: goods.loved.length ? "/collections/best-sellers" : "/shop",
        button: "Shop all",
      },
      {
        of: "sale" as const,
        eyebrow: "Last pieces, better prices",
        title: CLEARANCE.label,
        text: "Pieces at a lower price, while they last.",
        link: CLEARANCE.link,
        button: "See Clearance",
      },
    ],
    [gifts, rest] = [lists.slice(0, 2), lists.slice(2)],
    shelf = (l: (typeof lists)[number], light: boolean) =>
      goods[l.of].length > 0 && (
        <CollectionShowcase
          key={l.of}
          eyebrow={l.eyebrow}
          title={l.title}
          text={l.text}
          link={l.link}
          products={goods[l.of]}
          light={light}
        />
      ),
    empty = (some: typeof lists) => some.filter((l) => !goods[l.of].length);
  return (
    <>
      <section className="s-part s-ivory">
        <div className="s-in s-center">
          <OrnamentalDivider />
          <p className="s-eyebrow">Curated for every tradition</p>
          <h2>Shop by Collection</h2>
          <p className="s-muted">A celebration of craftsmanship, culture and timeless beauty.</p>
          <Kinds kinds={kindsOf(shop, true)} />
          {kindsOf(shop, true).some((k) => k.soon && k.image) && (
            <p className="s-fine">Pictures marked “Coming soon” show our designs, not products for sale.</p>
          )}
        </div>
      </section>
      <Band
        picture={PORTRAIT}
        eyebrow="Temple gold and silk"
        title="The Maharani Collection"
        text="A haram, jhumkas and bangles made to be worn together, with the silk they were always meant for."
        button="Discover the collection"
        link="/shop/temple-jewellery"
      />
      <CollectionShowcase
        eyebrow="From the temple towns"
        title="Temple Jewellery"
        text="Harams, chokers, jhumkas and vaddanams with the motifs of the great temples."
        link="/shop/temple-jewellery"
        products={goods["temple-jewellery"]}
        kinds={insideOf(shop, "temple-jewellery")}
      />
      <CollectionShowcase
        eyebrow="Woven for the whole family"
        title="Traditional Wear"
        text="Silk and zari for women, men, boys and girls."
        link="/shop/all-traditional-wear"
        products={goods["all-traditional-wear"]}
        kinds={insideOf(shop, "all-traditional-wear")}
        light
      />
      <CollectionShowcase
        eyebrow="For the pooja room"
        title="Divine Essentials"
        text="Brass deepams, idols and everything a home temple needs."
        link="/shop/divine-essentials"
        products={goods["divine-essentials"]}
        kinds={insideOf(shop, "divine-essentials")}
      />
      {gifts.map((l) => shelf(l, true))}
      {empty(gifts).length > 0 && (
        <section className="s-part s-ivory">
          <div className="s-in">
            <Panels panels={empty(gifts)} />
          </div>
        </section>
      )}
      {goods["bracelets-bangles"].length ? (
        <CollectionShowcase
          eyebrow="Adorned in tradition"
          title="Bracelets & Bangles"
          text="Carved kadas and bangles, for one wrist or both."
          link="/shop/bracelets-bangles"
          products={goods["bracelets-bangles"]}
        />
      ) : (
        <Band
          turned
          picture={HOUSE_PICTURES.bangles!}
          eyebrow="Adorned in tradition"
          title="Bracelets & Bangles"
          text="Carved kadas and bangles with elephants, lotuses and Lakshmi, for one wrist or both."
          button="Explore bangles"
          link="/shop/bracelets-bangles"
        />
      )}
      {rest.map((l, i) => shelf(l, i !== 1))}
      {empty(rest).length > 0 && (
        <section className="s-part s-ivory">
          <div className="s-in">
            <Panels panels={empty(rest)} />
          </div>
        </section>
      )}
      <section className="s-part s-story">
        <div className="s-in s-center">
          <OrnamentalDivider />
          <p className="s-eyebrow">Where it all comes from</p>
          <h2>The {shop.name} Heritage Story</h2>
          <p className="s-say">
            For centuries, goldsmiths in South India made jewellery for temples and royal courts: Lakshmi on a lotus,
            peacocks, elephants, rubies and rows of pearls. Those motifs still travel from one generation to the next.
            {` ${shop.name} `}
            brings pieces made in that tradition to homes far from India. These four are from museums and collections,
            and not for sale here.
          </p>
          <Gallery pictures={LOVED.flatMap((f) => PICTURES.filter((p) => p.file === f))} />
          <Link className="btn plain" href="/gallery">
            See all {PICTURES.length} photos
          </Link>
        </div>
      </section>
      <section className="s-letter">
        <div>
          <p className="s-eyebrow">Letters from India</p>
          <h2>Hear from us first</h2>
          {shop.email ? (
            <>
              <p>New pieces, festival dates and early access. Write to us once and we add you to the list.</p>
              <a
                className="btn"
                href={`mailto:${shop.email}?subject=${encodeURIComponent("Add me to the newsletter")}`}
              >
                Join by email
              </a>
            </>
          ) : (
            <p>Our newsletter with new pieces and festival dates starts soon. You will be able to sign up here.</p>
          )}
        </div>
      </section>
    </>
  );
}
