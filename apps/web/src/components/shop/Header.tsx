"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Lotus from "./Lotus";
import Menu, { type Go } from "./Menu";
import { useSaved } from "./saved";

export default function Header({ name, links }: { name: string; links: Go[] }) {
  const { cart, wishlist } = useSaved(),
    count = cart.reduce((n, l) => n + l.quantity, 0),
    path = usePathname(),
    menu = useRef<HTMLDialogElement>(null);
  useEffect(() => menu.current?.close(), [path]);
  return (
    <header className="s-head">
      <div className="s-bar">
        <Link href="/" className="s-brand">
          <Lotus />
          {name}
          <small>India&apos;s Timeless Elegance</small>
        </Link>
        <nav aria-label="Yours" className="s-mine">
          <button type="button" className="s-menu" onClick={() => menu.current?.showModal()}>
            ☰ Menu
          </button>
          <Link href="/search">
            <span aria-hidden>⌕ </span>Search
          </Link>
          <Link href="/track">Orders</Link>
          <Link href="/wishlist">
            <span aria-hidden>♡ </span>Wishlist ({wishlist.length})
          </Link>
          <Link href="/cart">Bag ({count})</Link>
          <span className="s-land" title="We ship within the United States. Prices are in US dollars.">
            US · USD $
          </span>
        </nav>
      </div>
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
    </header>
  );
}
