"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type ReactNode } from "react";
import type { Answer } from "@alankara/shared/dto/answers";
import { usd } from "./Card";

export type Chip = { label: string; href: string };
export default function Filters({
  path,
  query,
  filters,
  price,
  inStock,
  onSale,
  total,
  chips,
  clear,
  sorts,
  children,
}: {
  path: string;
  query: string;
  filters: Answer<"/site/catalog">["filters"];
  price: { min: number; max: number } | null;
  inStock: number;
  onSale: number;
  total: number;
  chips: Chip[];
  clear: string;
  sorts: { value: string; label: string }[];
  children: ReactNode;
}) {
  const router = useRouter(),
    [busy, start] = useTransition(),
    // Ticks show at once; the list follows when it has loaded.
    [asked, setAsked] = useState(query),
    [known, setKnown] = useState(query),
    // On a computer the filters always stand at the side. On a phone they open below the button.
    [open, setOpen] = useState(false),
    panel = useId(),
    q = new URLSearchParams(asked);
  if (known !== query) {
    setKnown(query);
    setAsked(query);
  }
  const go = (change: (x: URLSearchParams) => void) => {
    const x = new URLSearchParams(asked);
    x.delete("page");
    change(x);
    setAsked(x.toString());
    start(() => router.push(x.size ? `${path}?${x}` : path, { scroll: false }));
  };
  const toggle = (key: string, value: string, on: boolean) =>
    go((x) => {
      const have = (x.get(key) ?? "").split(",").filter(Boolean),
        next = on ? [...have, value] : have.filter((v) => v !== value);
      if (next.length) x.set(key, next.join(","));
      else x.delete(key);
    });
  const flag = (key: string, on: boolean) => go((x) => (on ? x.set(key, "1") : x.delete(key)));
  const body = (
    <div className="s-filters">
      {filters.map((f) => (
        <fieldset key={f.key}>
          <legend>{f.label}</legend>
          {f.choices.map((c) => (
            <label key={c.value}>
              <input
                type="checkbox"
                checked={(q.get(`f.${f.key}`) ?? "").split(",").includes(c.value)}
                onChange={(e) => toggle(`f.${f.key}`, c.value, e.target.checked)}
              />
              {c.swatch && <i style={{ background: c.swatch }} />}
              <span>{c.label}</span>
              <span className="soft num">{c.count}</span>
            </label>
          ))}
        </fieldset>
      ))}
      {price && price.max > price.min && (
        <form
          key={`${q.get("min")}-${q.get("max")}`}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            go((x) => {
              for (const k of ["min", "max"]) {
                const n = Number(String(f.get(k)).replace(/[^\d.]/g, ""));
                if (n > 0) x.set(k, String(Math.round(n * 100)));
                else x.delete(k);
              }
            });
          }}
        >
          <fieldset>
            <legend>Price</legend>
            <p className="soft">
              {usd(price.min)} to {usd(price.max)}
            </p>
            <div className="s-range">
              <label>
                From
                <input name="min" inputMode="decimal" defaultValue={q.get("min") ? Number(q.get("min")) / 100 : ""} />
              </label>
              <label>
                To
                <input name="max" inputMode="decimal" defaultValue={q.get("max") ? Number(q.get("max")) / 100 : ""} />
              </label>
              <button className="btn plain">Apply</button>
            </div>
          </fieldset>
        </form>
      )}
      <fieldset>
        <legend>Availability</legend>
        <label>
          <input type="checkbox" checked={q.get("stock") === "1"} onChange={(e) => flag("stock", e.target.checked)} />
          <span>In stock</span>
          <span className="soft num">{inStock}</span>
        </label>
        {(onSale > 0 || q.get("sale")) && (
          <label>
            <input type="checkbox" checked={q.get("sale") === "1"} onChange={(e) => flag("sale", e.target.checked)} />
            <span>On sale</span>
            <span className="soft num">{onSale}</span>
          </label>
        )}
      </fieldset>
    </div>
  );
  return (
    <div className="s-list">
      <div className="s-tools">
        <form
          role="search"
          key={q.get("q")}
          onSubmit={(e) => {
            e.preventDefault();
            const text = String(new FormData(e.currentTarget).get("q")).trim();
            go((x) => (text ? x.set("q", text) : x.delete("q")));
          }}
        >
          <input
            type="search"
            name="q"
            aria-label="Search products"
            placeholder="Search products"
            defaultValue={q.get("q") ?? ""}
            autoFocus={path === "/search" && !q.get("q")}
          />
          <button className="btn">Search</button>
        </form>
        <button
          type="button"
          className="btn s-toggle"
          aria-expanded={open}
          aria-controls={panel}
          onClick={() => setOpen(!open)}
        >
          Filter{chips.length ? ` (${chips.length})` : ""}
        </button>
        <select
          aria-label="Sort"
          value={q.get("sort") ?? ""}
          onChange={(e) => go((x) => (e.target.value ? x.set("sort", e.target.value) : x.delete("sort")))}
        >
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <aside id={panel} aria-label="Filters" className={open ? "open" : undefined}>
        {body}
      </aside>
      <div className="s-found" aria-busy={busy}>
        <p role="status" className="s-muted">
          <b>
            {total} {total === 1 ? "product" : "products"}
          </b>
        </p>
        {chips.length > 0 && (
          <div className="s-chips">
            {chips.map((c) => (
              <Link key={c.label} href={c.href} scroll={false} aria-label={`Remove ${c.label}`}>
                {c.label} <span aria-hidden>✕</span>
              </Link>
            ))}
            <Link href={clear} scroll={false} className="s-clear">
              Clear all
            </Link>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
