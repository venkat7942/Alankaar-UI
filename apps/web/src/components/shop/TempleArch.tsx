import type { CSSProperties, ReactNode } from "react";
import type { HousePicture } from "./pictures";
/** A picture under a temple arch, with light that passes over the gold and lamps that burn. */
export default function TempleArch({
  picture: p,
  first,
  children,
}: {
  picture: HousePicture;
  first?: boolean;
  children?: ReactNode;
}) {
  return (
    <figure className="s-scene">
      <span className="s-arch">
        <img
          src={p.src}
          alt={p.alt}
          width={p.width || undefined}
          height={p.height || undefined}
          style={{ objectPosition: p.focus }}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : undefined}
          draggable={false}
        />
        {p.flames?.map(([x, y]) => (
          <i key={`${x} ${y}`} className="s-flame" style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties} />
        ))}
        <i className="s-glint" />
      </span>
      {p.floats?.map((x, i) => (
        <span key={x} className={`s-float f${i + 1}`} aria-hidden>
          <img src={x} alt="" loading="lazy" draggable={false} />
        </span>
      ))}
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}
