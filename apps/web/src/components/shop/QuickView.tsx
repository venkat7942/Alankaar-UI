"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { SiteProduct } from "@alankara/shared/dto/site";
import { send } from "@/client/send";
import ProductView from "./ProductView";
import { comingPiece } from "./showcase";

/** A product in a window above the list, with the same choices and buttons as its own page. */
export default function QuickView({ id, slug, name }: { id: string; slug: string; name: string }) {
  const box = useRef<HTMLDialogElement>(null),
    router = useRouter(),
    [open, setOpen] = useState(false),
    [found, setFound] = useState<{ product?: SiteProduct; error?: string }>({});
  async function look() {
    setOpen(true);
    box.current?.showModal();
    if (found.product) return;
    const soon = id.startsWith("coming-") && comingPiece(slug);
    if (soon) return setFound({ product: soon });
    setFound({});
    const r = await send<SiteProduct | { moved_to: string }>("GET", `/site/products/${encodeURIComponent(slug)}`);
    if (!r.ok) return setFound({ error: r.message });
    if ("moved_to" in r.data) return router.push(r.data.moved_to);
    setFound({ product: r.data });
  }
  return (
    <>
      <button type="button" className="s-quick" onClick={() => void look()}>
        Quick view<span className="s-unseen">: {name}</span>
      </button>
      <dialog
        ref={box}
        className="s-look"
        aria-label={name}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && box.current?.close()}
      >
        {open && (
          <div>
            <div className="row between">
              <Link href={`/products/${slug}`}>Open the full page</Link>
              <button type="button" className="btn plain" onClick={() => box.current?.close()}>
                Close
              </button>
            </div>
            {found.product ? (
              <ProductView p={found.product} pages={[]} />
            ) : found.error ? (
              <p className="error" role="alert">
                {found.error}
              </p>
            ) : (
              <p role="status">Loading</p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
