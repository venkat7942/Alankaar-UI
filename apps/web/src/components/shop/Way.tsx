import OrnamentalDivider from "./OrnamentalDivider";
const STEPS = [
  {
    title: "Chosen in India",
    text: "Our buyer picks each piece at the maker's shop.",
    icon: "M12 3C7 8 7 13 12 20C17 13 17 8 12 3ZM5 9C3 14 6 19 12 20C18 19 21 14 19 9",
  },
  {
    title: "Checked by hand",
    text: "Stones, clasps and finish are looked at before packing.",
    icon: "M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12M14.500 14.500L20 20M7.500 10l2 2l3.500-4",
  },
  {
    title: "Flown to the US",
    text: "One shared box, with its customs papers.",
    icon: "M3 13l18-8l-6 15l-3-6zM12 14l9-9",
  },
  { title: "At your door", text: "Sent from the US with a tracking number.", icon: "M4 11l8-7l8 7v9H4zM10 20v-6h4v6" },
];
/** The way of a piece from India. A gold line runs through the four steps while the page scrolls. */
const Way = () => (
  <section className="s-part s-ivory">
    <div className="s-in s-center">
      <OrnamentalDivider />
      <p className="s-eyebrow">Never miss India</p>
      <h2>From India to Your Door</h2>
      <ol className="s-journey">
        {STEPS.map((s) => (
          <li key={s.title}>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d={s.icon} />
            </svg>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
export default Way;
