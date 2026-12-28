"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

export type Go = { label: string; link: string; inside: { label: string; link: string }[] };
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
            <summary className={[l, ...l.inside].some((x) => x.link === path) ? "here" : undefined}>{l.label}</summary>
            <div>
              <Link href={l.link} aria-current={at(l.link)}>
                All {l.label}
              </Link>
              {l.inside.map((x) => (
                <Link key={x.link} href={x.link} aria-current={at(x.link)}>
                  {x.label}
                </Link>
              ))}
            </div>
          </details>
        ) : (
          <Link key={l.link + l.label} href={l.link} aria-current={at(l.link)}>
            {l.label}
          </Link>
        ),
      )}
    </div>
  );
}
