import Link from "next/link";
import ActionForm from "@/components/ActionForm";
import { choices } from "@/components/options";
import { Find, Head, one, pageOf, Pages, Status, Table, time, type Search } from "@/components/ui";
import { api } from "@/client/api";
import { staffPage } from "@/client/session";
export const metadata = { title: "Stock counts" };
export default async function Counts({ searchParams }: { searchParams: Promise<Search> }) {
  await staffPage();
  const s = await searchParams,
    [list, { bins }] = await Promise.all([
      api.get("/stock-counts", { query: { search: one(s, "q"), page: pageOf(s) } }),
      choices(),
    ]);
  return (
    <div className="stack">
      <Head title="Stock counts" />
      <p>Count one shelf at a time. Nothing changes in your stock until you finish the count.</p>
      <ActionForm
        path="/stock-counts"
        label="Count a shelf"
        submit="Start counting"
        go="/admin/inventory/counts/{id}"
        fields={[
          { name: "bin_id", label: "Shelf", type: "select", options: bins, value: bins[0]?.value, required: true },
          { name: "note", label: "Note (optional)" },
        ]}
      />
      <Find value={one(s, "q")} label="Number or shelf" />
      <Table
        rows={list.rows}
        id={(c) => c.id}
        empty="No counts yet."
        columns={[
          { label: "Count", cell: (c) => <Link href={`/admin/inventory/counts/${c.id}`}>{c.number}</Link> },
          { label: "Shelf", cell: (c) => c.bin },
          { label: "Status", cell: (c) => <Status value={c.status} /> },
          { label: "Started", cell: (c) => time(c.created_at) },
          { label: "Counted", right: true, cell: (c) => `${c.counted} of ${c.products}` },
          { label: "Differences", right: true, cell: (c) => c.differences },
        ]}
      />
      <Pages path="/admin/inventory/counts" search={s} more={list.more} />
    </div>
  );
}
