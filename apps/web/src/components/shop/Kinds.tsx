import Link from "next/link";
import Lotus from "./Lotus";
import Pending from "./Pending";
import type { Kind } from "./goods";

/** The kinds of goods in arches. One without goods says so and shows no photo. */
const Kinds = ({ kinds }: { kinds: Kind[] }) => (
  <ul className="s-kinds">
    {kinds.map((c) => (
      <li key={c.slug}>
        <Link href={`/shop/${c.slug}`}>
          <span className="s-photo">
            {c.image ? (
              <img src={c.image} alt="" loading="lazy" />
            ) : c.soon ? (
              <span className="s-soon">
                <Lotus />
                Coming soon
              </span>
            ) : (
              <Pending />
            )}
          </span>
          <span className="s-kind">{c.name}</span>
        </Link>
      </li>
    ))}
  </ul>
);
export default Kinds;
