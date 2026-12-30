"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import Brand from "./Brand";
import Menu, { type Go } from "./Menu";
import { useSaved } from "./saved";

const Tool = ({ href, icon, label, count }: { href: string; icon: ReactNode; label: string; count?: number }) => (
  <Link href={href} className="s-tool" aria-label={count === undefined ? label : `${label} (${count})`}>
    <svg viewBox="0 0 24 24" aria-hidden>
      {icon}
    </svg>
    <span aria-hidden>{label}</span>
    {!!count && (
      <b key={count} aria-hidden>
        {count}
      </b>
    )}
  </Link>
);
type Channel = { label: string; link: string };
const MARKS: { key: string; label: string; icon: ReactNode }[] = [
  {
    key: "instagram",
    label: "Instagram",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <circle cx="17.2" cy="6.9" r="1" fill="currentColor" />
      </>
    ),
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: <path fill="currentColor" d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" />,
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: (
      <path
        fill="currentColor"
        d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l6.2 3.3-6.2 3.3z"
      />
    ),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: (
      <path
        fill="currentColor"
        d="M5 3.5A1.8 1.8 0 1 1 5 7a1.8 1.8 0 0 1 0-3.5zM3.4 8.6H6.6V21H3.4zM9.2 8.6h3v1.7h.1c.4-.8 1.5-1.7 3.1-1.7 3.3 0 3.9 2.2 3.9 5V21h-3.2v-5.5c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9.2z"
      />
    ),
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: (
      <path
        fill="currentColor"
        d="M12 3.2A8.7 8.7 0 0 0 4.6 16.3L3.4 20.6l4.4-1.2A8.7 8.7 0 1 0 12 3.2zm4.8 12.3c-.2.6-1.2 1.1-1.6 1.1-.4.1-.9.2-2.9-.6-2.4-1-4-3.5-4.1-3.6-.2-.2-1.3-1.7-1.3-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.2.1.3 0 .5-.1.2-.2.3-.3.5l-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1.2-.2.7-.8.9-1.1.2-.3.4-.2.6-.1.3.1 1.6.8 1.9.9.3.2.5.2.5.4.1.2.1.8-.1 1.4z"
      />
    ),
  },
];
/** A social icon opens that page, never this shop. One without a real address is left out. */
function channels(social: Channel[], phone: string) {
  const own = (link: string) => {
    try {
      const host = new URL(link).hostname.replace(/^www\./, "");
      return host === "alankara-app.vercel.app" || host.endsWith(".vercel.app");
    } catch {
      return true;
    }
  };
  const rows = MARKS.flatMap((mark) => {
    const row = social.find((s) => s.label.toLowerCase().includes(mark.key) && !own(s.link));
    return row ? [{ ...mark, href: row.link }] : [];
  });
  const digits = phone.replace(/\D/g, "");
  if (digits.length >= 8 && !rows.some((row) => row.key === "whatsapp")) {
    const mark = MARKS.find((m) => m.key === "whatsapp")!;
    rows.push({ ...mark, href: `https://wa.me/${digits}` });
  }
  return rows;
}
/** The bar with the name and the tools, and below it the menu, which stays at the top while the page scrolls. */
export default function Header({
  name,
  links,
  social,
  phone,
}: {
  name: string;
  links: Go[];
  social: Channel[];
  phone: string;
}) {
  const { cart, wishlist } = useSaved(),
    count = cart.reduce((n, l) => n + l.quantity, 0),
    path = usePathname(),
    menu = useRef<HTMLDialogElement>(null),
    reach = channels(social, phone);
  useEffect(() => menu.current?.close(), [path]);
  return (
    <>
      <header className="s-head">
        {reach.length > 0 && (
          <nav className="s-social" aria-label="Alankaar">
            {reach.map((c) => (
              <a key={c.key} href={c.href} aria-label={c.label} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden>
                  {c.icon}
                </svg>
              </a>
            ))}
          </nav>
        )}
        <div className="s-bar">
          <div className="s-side">
            <button type="button" className="s-tool s-menu" onClick={() => menu.current?.showModal()}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
              <span>Menu</span>
            </button>
            <Tool
              href="/search"
              label="Search"
              icon={<path d="M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16.200 16.200L21 21" />}
            />
            <span className="s-land" title="We ship within the United States. Prices are in US dollars.">
              US · USD $
            </span>
          </div>
          <Link href="/" className="s-brand">
            <Brand name={name} line />
          </Link>
          <nav aria-label="Yours" className="s-side s-mine">
            <Tool
              href="/track"
              label="Orders"
              icon={<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500l8-4.500M12 12v9" />}
            />
            <Tool
              href="/wishlist"
              label="Wishlist"
              count={wishlist.length}
              icon={
                <path d="M12 20C4 14 3 10 4.500 7C6.500 3.500 10.500 4.500 12 8C13.500 4.500 17.500 3.500 19.500 7C21 10 20 14 12 20Z" />
              }
            />
            <Tool
              href="/cart"
              label="Bag"
              count={count}
              icon={<path d="M5 8h14l1 13H4zM8.500 8V7a3.500 3.500 0 0 1 7 0v1" />}
            />
          </nav>
        </div>
      </header>
      {links.length > 0 && (
        <nav aria-label="Shop" className="s-nav">
          <Menu links={links} path={path} />
        </nav>
      )}
      <dialog ref={menu} className="s-drawer" aria-label="Menu">
        <div className="row between">
          <span className="s-brand">{name}</span>
          <button type="button" className="btn plain" onClick={() => menu.current?.close()}>
            Close
          </button>
        </div>
        <nav aria-label="Menu">
          <Menu links={links} path={path} />
          <Link href="/track">Track an order</Link>
        </nav>
      </dialog>
    </>
  );
}
