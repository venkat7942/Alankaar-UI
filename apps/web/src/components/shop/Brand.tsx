import type { CSSProperties } from "react";
import Lotus from "./Lotus";
/** The lotus, the name letter by letter, and the line below. */
const Brand = ({ name, line }: { name: string; line?: boolean }) => (
  <>
    <Lotus />
    <span className="s-word" aria-hidden>
      {[...name].map((x, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {x === " " ? "\u00a0" : x}
        </span>
      ))}
    </span>
    <span className="s-unseen">{name}</span>
    {line && <small>India&apos;s Timeless Elegance</small>}
  </>
);
export default Brand;
