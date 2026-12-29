import type { CSSProperties } from "react";
/** A few slow motes of gold light. Their places are fixed, so the server and the browser draw the same ones. */
const MOTES = Array.from({ length: 12 }, (_, i) => ({
  "--x": `${(i * 37 + 9) % 97}%`,
  "--y": `${35 + ((i * 23) % 60)}%`,
  "--size": `${2 + (i % 3)}px`,
  "--time": `${13 + ((i * 5) % 9)}s`,
  "--wait": `${-((i * 7) % 17)}s`,
}));
const GoldenParticles = () => (
  <span className="s-motes" aria-hidden>
    {MOTES.map((m, i) => (
      <i key={i} style={m as CSSProperties} />
    ))}
  </span>
);
export default GoldenParticles;
