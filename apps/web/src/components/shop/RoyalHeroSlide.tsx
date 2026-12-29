import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import type { HousePicture } from "./pictures";
import TempleArch from "./TempleArch";

export type Slide = {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  button: string;
  link: string;
  picture?: HousePicture;
  /** The picture shows a design of the house and not goods of the shop. */
  concept?: boolean;
};
/** One slide: words as real text, the picture beside or behind them. */
export default function RoyalHeroSlide({ s, main, first }: { s: Slide; main?: boolean; first?: boolean }) {
  const Title = main ? "h1" : "h2";
  return (
    <>
      <span className="s-tower" aria-hidden />
      {s.picture && (
        <TempleArch picture={s.picture} first={first}>
          {s.concept && "Design picture. Not a product for sale."}
        </TempleArch>
      )}
      <div className="s-words">
        {s.eyebrow && <p className="s-eyebrow">{s.eyebrow}</p>}
        <Title>
          {s.title.split(" ").map((w, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="s-w" style={{ "--i": i } as CSSProperties}>
                {w}
              </span>
            </Fragment>
          ))}
        </Title>
        {s.text && <p className="pre">{s.text}</p>}
        {s.button && s.link && (
          <Link className="btn" href={s.link}>
            {s.button}
          </Link>
        )}
      </div>
    </>
  );
}
