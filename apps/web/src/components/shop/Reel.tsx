import Link from "next/link";
import { HOUSE_CATEGORIES } from "@alankara/shared/utilities/house";
import Lotus from "./Lotus";

const inside = HOUSE_CATEGORIES.filter(
    (c) => c.parent || ["royal-watches", "bracelets-bangles", "festive-gifts"].includes(c.slug),
  ),
  half = Math.ceil(inside.length / 2);
/** Two rows of categories that pass each other. They wait for a pointer or the keyboard. */
const Reel = () => (
  <nav className="s-reel" aria-label="Browse everything">
    {[inside.slice(0, half), inside.slice(half)].map((row, i) => (
      <div key={i}>
        {[false, true].map((copy) => (
          <ul key={String(copy)} aria-hidden={copy || undefined}>
            {row.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop/${c.slug}`} tabIndex={copy ? -1 : undefined}>
                  <Lotus />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    ))}
  </nav>
);
export default Reel;
