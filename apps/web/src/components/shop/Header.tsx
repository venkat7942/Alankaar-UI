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
/** The bar with the name and the tools, and below it the menu, which stays at the top while the page scrolls. */
export default function Header({ name, links }: { name: string; links: Go[] }) {
  const { cart, wishlist } = useSaved(),
    count = cart.reduce((n, l) => n + l.quantity, 0),
    path = usePathname(),
    menu = useRef<HTMLDialogElement>(null);
  useEffect(() => menu.current?.close(), [path]);
  return (
    <>
      <header className="s-head">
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
