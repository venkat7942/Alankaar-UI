import type { Metadata } from "next";
import Gallery, { KINDS, PICTURES } from "@/components/shop/Gallery";
export const metadata: Metadata = {
  title: "Jewellery gallery",
  description: "Indian and historic jewellery in photos, from museums and workshops.",
  alternates: { canonical: "/gallery" },
};
export default function GalleryPage() {
  return (
    <div className="s-in s-page">
      <h1>Jewellery gallery</h1>
      <p className="s-lead">
        {PICTURES.length} photos of jewellery we love, from museums, workshops and shops. These pieces are not for sale
        here. The photos were made smaller.
      </p>
      <nav className="row" aria-label="Kinds of jewellery">
        {KINDS.map((k) => (
          <a key={k.key} href={`#${k.key}`}>
            {k.title}
          </a>
        ))}
      </nav>
      {KINDS.map((k) => (
        <section key={k.key} id={k.key} className="s-part">
          <h2>{k.title}</h2>
          <Gallery pictures={PICTURES.filter((p) => p.kind === k.key)} />
        </section>
      ))}
    </div>
  );
}
