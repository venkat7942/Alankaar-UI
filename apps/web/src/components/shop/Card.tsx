import Link from "next/link";
import type { SiteCard } from "@alankara/shared/dto/site";
import { formatMoney } from "@alankara/shared/utilities/money";
import AddButton from "./AddButton";
import Pending from "./Pending";
import QuickView from "./QuickView";
import WishButton from "./WishButton";

export const usd = (n: number) => formatMoney(n, "USD");
export const STATES: Record<string, string> = {
  coming_soon: "Coming soon",
  sold_out: "Sold out",
  no_price: "Not for sale yet",
  no_checkout: "Not for sale yet",
  not_synced: "Not for sale yet",
};
/** In stock, few left, sold out or coming soon, always in words. */
export const State = ({ buy, left }: { buy: string; left: number | null }) => (
  <span className={`s-state ${buy === "ok" ? (left === null ? "in" : "few") : buy === "coming_soon" ? "soon" : "out"}`}>
    {buy !== "ok" ? STATES[buy] : left !== null ? `Only ${left} left` : "In stock"}
  </span>
);
export default function Card({ p, first }: { p: SiteCard; first?: boolean }) {
  return (
    <li className="s-card">
      <Link href={`/products/${p.slug}`}>
        <span className="s-photo">
          {p.image ? (
            <img
              src={p.image.medium}
              srcSet={`${p.image.small} 480w, ${p.image.medium} 960w`}
              sizes="(min-width: 1000px) 25vw, (min-width: 640px) 33vw, 50vw"
              alt={p.image.alt}
              width={p.image.width}
              height={p.image.height}
              loading={first ? "eager" : "lazy"}
              fetchPriority={first ? "high" : undefined}
            />
          ) : (
            <Pending />
          )}
          {p.second_image && <img className="s-turn" src={p.second_image.medium} alt="" loading="lazy" />}
          <State buy={p.buy} left={p.left} />
        </span>
        <span className="s-name">{p.name}</span>
      </Link>
      <span className="s-price">
        {p.from_minor === null && p.buy === "coming_soon" && "Price coming soon"}
        {p.from_minor !== null && (
          <>
            {p.to_minor !== p.from_minor && "From "}
            {p.was_minor ? (
              <>
                <b className="s-sale">{usd(p.from_minor)}</b> <s>{usd(p.was_minor)}</s>
              </>
            ) : (
              usd(p.from_minor)
            )}
          </>
        )}
      </span>
      <span className="s-note">{[p.badge, !p.image && "photography pending"].filter(Boolean).join(" · ")}</span>
      {p.colors.length > 1 && (
        <span className="s-dots">
          {p.colors.slice(0, 6).map((c) => (
            <i key={c.label} style={{ background: c.swatch || "var(--soft)" }} title={c.label} />
          ))}
          {p.colors.length} colors
        </span>
      )}
      {p.buy === "ok" && <AddButton p={p} />}
      <QuickView id={p.id} slug={p.slug} name={p.name} />
      <WishButton id={p.id} name={p.name} />
    </li>
  );
}
export const Cards = ({ products, first }: { products: SiteCard[]; first?: boolean }) => (
  <ul className="s-cards s-snap">
    {products.map((p, i) => (
      <Card key={p.id} p={p} first={first && i < 4} />
    ))}
  </ul>
);
