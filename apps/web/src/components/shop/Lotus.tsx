const PETALS = [
  "M50 47 Q12 47 5 29 Q29 24 50 47",
  "M50 47 Q88 47 95 29 Q71 24 50 47",
  "M50 46 Q18 38 16 13 Q40 14 50 46",
  "M50 46 Q82 38 84 13 Q60 14 50 46",
  "M50 45 Q26 24 50 2 Q74 24 50 45",
  "M34 53 H66",
];
/** The mark of the house: a lotus in one line of gold. In the header it draws itself, and opens under the pointer. */
const Lotus = () => (
  <svg viewBox="0 0 100 56" width="76" height="42" aria-hidden className="s-lotus">
    {PETALS.map((d) => (
      <path key={d} d={d} pathLength={1} />
    ))}
  </svg>
);
export default Lotus;
