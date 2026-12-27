import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import { choices } from "@/components/options";
import { Head, Section, Table, time, Trail } from "@/components/ui";
import { api } from "@/client/api";
import { staffPage } from "@/client/session";
export const metadata = { title: "Stock count" };
export default async function Count({ params }: { params: Promise<{ id: string }> }) {
  await staffPage();
  const { id } = await params,
    [d, { variants }] = await Promise.all([api.get("/stock-counts/:id", { id }), choices()]),
    open = d.status === "open",
    name = (l: (typeof d.lines)[number]) => `${l.name}${l.title === "Default" ? "" : `, ${l.title}`} (${l.sku})`,
    ready = d.lines.length > 0 && d.counted === d.products;
  return (
    <div className="stack wide">
      <Head title={d.number} back={["/admin/inventory/counts", "Stock counts"]} status={d.status} />
      <p>
        Shelf {d.bin}, started {time(d.created_at)}. {d.note}
      </p>
      {open && (
        <>
          {d.lines.length > 0 && (
            <ActionForm
              key={d.lines.map((l) => `${l.variant_id}${l.counted}`).join()}
              open
              path={`/stock-counts/${id}/lines`}
              method="PUT"
              label="Type in what you see"
              intro="Count first, then compare. An empty line is not counted yet; enter 0 when nothing is there."
              submit="Save the numbers"
              tone={ready ? "plain" : "main"}
              done="Saved. Compare the numbers below."
              fields={[
                {
                  name: "lines",
                  label: "Products on this shelf",
                  type: "rows",
                  columns: [{ name: "counted", label: "Counted", type: "number", min: 0 }],
                  rows: d.lines.map((l) => ({
                    label: name(l),
                    fixed: { variant_id: l.variant_id },
                    values: { counted: l.counted ?? "" },
                  })),
                },
              ]}
            />
          )}
          <ActionForm
            path={`/stock-counts/${id}/found`}
            label="Add something else you found here"
            submit="Add it"
            fields={[
              { name: "variant_id", label: "Product", type: "select", options: variants, required: true },
              { name: "counted", label: "Counted", type: "number", min: 0, required: true },
            ]}
          />
        </>
      )}
      <Section title="Counted and expected">
        <Table
          rows={d.lines}
          id={(l) => l.id}
          empty="The app has nothing on this shelf. Add what you found."
          columns={[
            {
              label: "Product",
              cell: (l) => (
                <>
                  <Link href={`/admin/products/${l.product_id}`}>{l.name}</Link>
                  <br />
                  <span className="soft">{l.sku}</span>
                </>
              ),
            },
            { label: "Counted", right: true, cell: (l) => l.counted ?? "Not yet" },
            { label: "In the app", right: true, cell: (l) => (l.counted === null ? "" : l.expected) },
            {
              label: "Difference",
              right: true,
              cell: (l) => {
                const n = l.counted === null ? 0 : l.counted - l.expected;
                return n ? <span className="error">{n > 0 ? `+${n}` : n}</span> : l.counted === null ? "" : 0;
              },
            },
          ]}
        />
      </Section>
      {open && (
        <div className="row">
          <ActionForm
            path={`/stock-counts/${id}/post`}
            label="Finish the count"
            tone={ready ? "main" : "plain"}
            confirm={{
              title: "Finish this count?",
              text: d.differences
                ? `The stock of ${d.differences} ${d.differences === 1 ? "product" : "products"} changes to what you counted.`
                : "Everything is as expected. The stock does not change.",
              action: "Finish",
              keep: "Keep counting",
            }}
          />
          <ActionForm
            path={`/stock-counts/${id}/cancel`}
            label="Cancel the count"
            tone="danger"
            confirm={{ title: `Cancel ${d.number}?`, text: "The stock does not change.", keep: "Keep counting" }}
          />
        </div>
      )}
      <Section title="History">
        <Trail rows={d.history} />
      </Section>
    </div>
  );
}
