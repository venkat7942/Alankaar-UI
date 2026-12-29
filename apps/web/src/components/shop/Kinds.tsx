import Link from "next/link";
import Lotus from "./Lotus";
import Pending from "./Pending";
import type { Kind } from "./goods";

/** The kinds of goods in arches. One without goods says so, also when a design picture of the house stands in it. */
const Kinds = ({ kinds }: { kinds: Kind[] }) => (
  <ul className={`s-kinds s-snap of${kinds.length}`}>
    {kinds.map((c) => (
      <li key={c.slug}>
        <Link href={`/shop/${c.slug}`} className="s-glow">
          <span className="s-photo">
            {c.image ? (
              <img src={c.image} alt="" loading="lazy" />
            ) : c.soon ? (
              <span className="s-soon">
                <Lotus />
              </span>
            ) : (
              <Pending />
            )}
            {c.soon && <span className="s-flag">Coming soon</span>}
          </span>
          <span className="s-kind">{c.name}</span>
        </Link>
      </li>
    ))}
  </ul>
);
export default Kinds;
