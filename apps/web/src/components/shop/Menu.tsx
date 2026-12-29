"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Lotus from "./Lotus";

export type Go = { label: string; link: string; inside: { label: string; link: string; image?: string }[] };
/** The links of the shop. A category with sub-categories opens them below itself. */
export default function Menu({ links, path }: { links: Go[]; path: string }) {
  const box = useRef<HTMLDivElement>(null);
  const close = (but?: EventTarget | null) =>
    box.current?.querySelectorAll("details").forEach((d) => {
      if (!(but instanceof Node && d.contains(but))) d.open = false;
    });
  useEffect(() => close(), [path]);
  useEffect(() => {
    const press = (e: Event) => close(e.target);
    document.addEventListener("click", press);
    return () => document.removeEventListener("click", press);
  }, []);
  const at = (link: string) => (path === link ? "page" : undefined);
  return (
    <div
      ref={box}
      className="s-links"
      onKeyDown={(e) => {
        const open = e.key === "Escape" && box.current?.querySelector<HTMLDetailsElement>("details[open]");
        if (!open) return;
        // The menu of a phone is a dialog. The first Escape closes only the list inside it.
        e.preventDefault();
        open.open = false;
        open.querySelector("summary")!.focus();
      }}
    >
      {links.map((l) =>
        l.inside.length ? (
          <details key={l.link + l.label}>
            <summary className={[l, ...l.inside].some((x) => x.link === path) ? "here" : undefined}>
              <span>{l.label}</span>
            </summary>
            <div className="s-panel">
              <Link href={l.link} aria-current={at(l.link)} className="s-whole">
                All {l.label}
              </Link>
              {l.inside.map((x) => (
                <Link key={x.link} href={x.link} aria-current={at(x.link)}>
                  <span className="s-mini" aria-hidden>
                    {x.image ? <img src={x.image} alt="" loading="lazy" /> : <Lotus />}
                  </span>
                  <span>{x.label}</span>
                </Link>
              ))}
            </div>
          </details>
        ) : (
          <Link key={l.link + l.label} href={l.link} aria-current={at(l.link)}>
            <span>{l.label}</span>
          </Link>
        ),
      )}
    </div>
  );
}
