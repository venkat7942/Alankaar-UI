import Link from "next/link";
import type { ReactNode } from "react";
import type { Answer } from "@alankara/shared/dto/answers";
import { HOUSE_LINE } from "@alankara/shared/utilities/house";
import Header from "./Header";
import Lotus from "./Lotus";
import Ticker from "./Ticker";
import "./shop.css";

/** The website around a page. The admin's previews use the same one. */
export default function Frame({ shop: s, children }: { shop: Answer<"/site/shop">; children: ReactNode }) {
  // Until a menu is published, it leads to what there is.
  const mains = s.categories.filter((c) => !c.parent_id && c.products > 0),
    chosen = mains.filter((c) => c.featured),
    links = s.navigation.length
      ? s.navigation
      : mains.length
        ? [
            { label: "Home", link: "/" },
            ...(chosen.length ? chosen : mains).slice(0, 7).map((c) => ({ label: c.name, link: `/shop/${c.slug}` })),
            { label: "Shop All", link: "/shop" },
          ]
        : [];
  const menu = links.map((l) => {
    const main = s.categories.find((c) => `/shop/${c.slug}` === l.link);
    return {
      ...l,
      inside: s.categories
        .filter((c) => main && c.parent_id === main.id && c.products > 0)
        .map((c) => ({ label: c.name, link: `/shop/${c.slug}` })),
    };
  });
  return (
    <div className={`shop ${s.practice ? "s-sample" : ""}`}>
      <a href="#content" className="s-skip">
        Skip to the content
      </a>
      {s.announcement ? (
        <p className="s-news">
          {s.announcement.link ? <Link href={s.announcement.link}>{s.announcement.text}</Link> : s.announcement.text}
        </p>
      ) : (
        <Ticker text={HOUSE_LINE} />
      )}
      <Header name={s.name} links={menu} />
      <main id="content">{children}</main>
      <footer className="s-foot">
        <Link href="/" className="s-brand">
          <Lotus />
          {s.name}
        </Link>
        <p className="pre">{s.footer.text || "Rooted in heritage. Adorned with elegance."}</p>
        <nav aria-label="Shop and help">
          <Link href="/collections">Collections</Link>
          <Link href="/gallery">Jewellery gallery</Link>
          <Link href="/cart">Shopping Bag</Link>
          {s.footer.links.map((l) => (
            <Link key={l.link + l.label} href={l.link}>
              {l.label}
            </Link>
          ))}
          {!s.footer.links.some((l) => l.link === "/track") && <Link href="/track">Track an order</Link>}
        </nav>
        <nav aria-label="Contact and sign in">
          {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
          {s.phone && <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>}
          {s.footer.social.map((l) => (
            <a key={l.link} href={l.link} rel="noopener">
              {l.label}
            </a>
          ))}
          <Link href="/login">Sign in for staff and suppliers</Link>
        </nav>
      </footer>
      {s.practice && (
        <p className="s-practice">
          Practice shop · Sample products and prices · Photos show the style, not the exact piece · No real money,
          nothing is shipped
        </p>
      )}
    </div>
  );
}
