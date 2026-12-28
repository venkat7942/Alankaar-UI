import Link from "next/link";
import type { Answer } from "@alankara/shared/dto/answers";
import ActionForm from "./ActionForm";

/** What the warehouse needs before the first box arrives. `brief` shows only what is still open. */
export default function WarehouseSetup({
  steps,
  mayTick,
  brief,
}: {
  steps: Answer<"/warehouse-setup">;
  mayTick: boolean;
  brief?: boolean;
}) {
  const done = steps.filter((x) => x.done),
    shown = brief ? steps.filter((x) => !x.done) : steps,
    ticked = done.filter((x) => x.by_hand).map((x) => x.key);
  return (
    <section className="stack tight" aria-labelledby="ready">
      <h2 id="ready">Get the warehouse ready</h2>
      <p>
        {done.length} of {steps.length} done.
      </p>
      <ul className="ready">
        {shown.map((x) => (
          <li key={x.key}>
            <span className={`pill ${x.done ? "done" : "wait"}`}>{x.done ? "Done" : "To do"}</span>
            <span>
              <b>{x.label}</b>
              <br />
              <span className="soft">{x.help}</span>
            </span>
            {x.by_hand
              ? mayTick && (
                  <ActionForm
                    path="/settings/rules"
                    method="PUT"
                    label={x.done ? "Not ready" : "It is ready"}
                    tone="plain"
                    body={{
                      settings: {
                        warehouseReady: x.done ? ticked.filter((k) => k !== x.key) : [...ticked, x.key],
                      },
                    }}
                  />
                )
              : !x.done && (
                  <Link className="btn plain" href={x.href} aria-label={`Open: ${x.label}`}>
                    Open
                  </Link>
                )}
          </li>
        ))}
      </ul>
    </section>
  );
}
