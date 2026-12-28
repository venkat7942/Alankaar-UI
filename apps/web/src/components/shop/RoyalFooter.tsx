import Link from "next/link";
import type { Answer } from "@alankara/shared/dto/answers";
import Lotus from "./Lotus";
import type { Go } from "./Menu";

/** The end of every page: the name under a temple tower, the shop, help and how to reach us. */
export default function RoyalFooter({ shop: s, menu }: { shop: Answer<"/site/shop">; menu: Go[] }) {
  return (
    <footer className="s-foot">
      <span className="s-tower" aria-hidden />
      <div className="s-in">
        <div className="s-house">
          <Link href="/" className="s-brand">
            <Lotus />
            {s.name}
          </Link>
          <p className="pre">{s.footer.text || "India's timeless elegance. Rooted in heritage, adorned with grace."}</p>
        </div>
        <nav aria-label="Shop by collection">
          <p className="s-over">Shop</p>
          {menu
            .filter((l) => l.link !== "/")
            .map((l) => (
              <Link key={l.link + l.label} href={l.link}>
                {l.label}
              </Link>
            ))}
        </nav>
        <nav aria-label="Shop and help">
          <p className="s-over">Help</p>
          {!s.footer.links.some((l) => l.link === "/track") && <Link href="/track">Track an order</Link>}
          {s.footer.links.map((l) => (
            <Link key={l.link + l.label} href={l.link}>
              {l.label}
            </Link>
          ))}
          <Link href="/collections">Collections</Link>
          <Link href="/gallery">Jewellery gallery</Link>
          <Link href="/cart">Shopping Bag</Link>
        </nav>
        <nav aria-label="Contact and sign in">
          <p className="s-over">Reach us</p>
          {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
          {s.phone && <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>}
          {s.footer.social.map((l) => (
            <a key={l.link} href={l.link} rel="noopener">
              {l.label}
            </a>
          ))}
          <Link href="/login">Sign in for staff and suppliers</Link>
          <p>United States · USD $</p>
        </nav>
      </div>
    </footer>
  );
}
