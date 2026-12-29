"use client";
import Link from "next/link";
import { useState } from "react";
import type { SiteCard } from "@alankara/shared/dto/site";
import { addToCart } from "./saved";
/** Puts a product without choices straight into the bag. One with sizes or colors opens its page first. */
export default function AddButton({ p }: { p: Pick<SiteCard, "name" | "slug" | "variant_id" | "most"> }) {
  const [said, setSaid] = useState("");
  if (!p.variant_id)
    return (
      <Link className="btn" href={`/products/${p.slug}`}>
        Choose options<span className="s-unseen"> of {p.name}</span>
      </Link>
    );
  return (
    <>
      <button
        type="button"
        className={`btn ${said ? "did" : ""}`}
        onClick={(e) => {
          const { total, added } = addToCart(p.variant_id!, 1, p.most);
          if (added) e.currentTarget.dispatchEvent(new CustomEvent("alankar:added", { bubbles: true }));
          setSaid(
            added ? (total === 1 ? "Added to your bag" : `In your bag: ${total}`) : `All ${p.most} are in your bag`,
          );
        }}
      >
        Add to bag<span className="s-unseen">: {p.name}</span>
      </button>
      <span role="status" className="s-note">
        {said}
      </span>
    </>
  );
}
