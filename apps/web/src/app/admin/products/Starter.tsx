"use client";
import { useRouter } from "next/navigation";
import type { Answer } from "@alankara/shared/dto/answers";
import { useTurns } from "@/client/turns";
import Progress from "@/components/Progress";

type State = Answer<"/catalog/starter">;
/** Offers the owner's first product list until all of it is here. */
export default function Starter({ state: s }: { state: State }) {
  const router = useRouter(),
    { turn, problem, run } = useTurns();
  return (
    <section className="box stack" aria-label="Your starter list">
      <p>
        <b>Your starter list has {s.total} products in 16 categories.</b>{" "}
        {s.done > 0 && `${s.done} of them are here already. `}
        {s.publishes
          ? "This is a practice shop, so they go on sale as samples."
          : "They come in as drafts with example prices. Customers see nothing until you check and publish each one."}
      </p>
      {turn ? (
        <Progress turn={turn} what="Adding products" />
      ) : (
        <div>
          <button
            type="button"
            className="btn plain"
            onClick={async () => {
              await run<State>(null, "/catalog/starter", (x) => x);
              router.refresh();
            }}
          >
            {s.done ? "Add the rest" : "Add the starter list"}
          </button>
        </div>
      )}
      {problem && (
        <p className="error" role="alert">
          {problem}
        </p>
      )}
    </section>
  );
}
