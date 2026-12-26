import pictures from "./gallery.json";

/** The owner's 115 photos: free to use, but of museum pieces and other people's goods, so never shown as products. */
export const KINDS = [
  { key: "n", title: "Necklaces and pendants" },
  { key: "e", title: "Earrings" },
  { key: "b", title: "Bangles and bracelets" },
  { key: "r", title: "Rings" },
  { key: "h", title: "Hair, nose and turban ornaments" },
  { key: "s", title: "Shops and craft" },
];
export type Picture = (typeof pictures)[number];
export const PICTURES: Picture[] = pictures;

/** The photos with who made each one. Most of the licences ask for exactly this line. */
export default function Gallery({ pictures }: { pictures: Picture[] }) {
  return (
    <ul className="s-gallery">
      {pictures.map((p) => (
        <li key={p.file}>
          <figure>
            <img src={`/gallery/${p.file}.webp`} alt={p.name} width={p.width} height={p.height} loading="lazy" />
            <figcaption>
              {p.name}
              <small>
                <a href={p.source} rel="noopener" aria-label={`Source of the photo: ${p.name}`}>
                  {p.by ? `Photo: ${p.by}` : "Photo source"}
                </a>{" "}
                {p.terms ? (
                  <a href={p.terms} rel="license noopener">
                    {p.license}
                  </a>
                ) : (
                  p.license
                )}
              </small>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
