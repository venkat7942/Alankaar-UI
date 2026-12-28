"use client";
import { useState } from "react";
/** The moving line at the top. It can be stopped, and stands still for people who asked their device for less movement. */
export default function Ticker({ text }: { text: string }) {
  const [still, setStill] = useState(false);
  return (
    <div className={`s-ticker ${still ? "still" : ""}`}>
      <p>
        <span>{text}</span>
        <span aria-hidden> ✦ {text}</span>
      </p>
      <button type="button" aria-pressed={still} aria-label="Stop the moving line" onClick={() => setStill(!still)}>
        <span aria-hidden>{still ? "▶" : "❚❚"}</span>
      </button>
    </div>
  );
}
