const PETALS = [
  "M50 47 Q12 47 5 29 Q29 24 50 47",
  "M50 47 Q88 47 95 29 Q71 24 50 47",
  "M50 46 Q18 38 16 13 Q40 14 50 46",
  "M50 46 Q82 38 84 13 Q60 14 50 46",
  "M50 45 Q26 24 50 2 Q74 24 50 45",
  "M34 53 H66",
];
const BORDER = "M50 53 H34 Q18 49 5 29 Q12 20 16 13 Q30 5 50 2 Q70 5 84 13 Q90 20 95 29 Q82 49 66 53 H50";
/** The mark of the house: a lotus in one line of gold. In the header it draws itself, and opens under the pointer. One white light travels the outer border. */
const Lotus = () => (
  <svg viewBox="0 0 100 56" width="76" height="42" aria-hidden className="s-lotus">
    {PETALS.map((d) => (
      <path key={d} d={d} pathLength={1} />
    ))}
    <path className="s-shine" d={BORDER} pathLength={100} strokeDasharray="8 92">
      <animate attributeName="stroke-dashoffset" from="100" to="0" dur="4.8s" repeatCount="indefinite" />
    </path>
  </svg>
);
export default Lotus;
