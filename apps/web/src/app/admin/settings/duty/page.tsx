import ActionForm from "@/components/ActionForm";
import { day, Head, Table } from "@/components/ui";
import { api } from "@/client/api";
import { staffPage } from "@/client/session";
import { today } from "@alankara/shared/utilities/dates";
export const metadata = { title: "Duty" };
export default async function Duty() {
  await staffPage();
  const rates = await api.get("/duty-rates");
  return (
    <div className="stack">
      <Head title="Duty" />
      <p>
        Ask your customs broker for the full duty of each customs code, with every extra duty for goods from India added
        up. Write the answer here. The app does not know duty by itself.
      </p>
      <Table
        rows={rates}
        id={(r) => r.id}
        empty="No duty yet. Without it, the app cannot tell what a product will really cost you."
        columns={[
          { label: "Customs code", cell: (r) => r.hs_code },
          { label: "Duty", right: true, cell: (r) => `${r.duty_bp / 100}%` },
          { label: "Confirmed", cell: (r) => day(r.confirmed_on) },
          { label: "Note", cell: (r) => r.note },
          {
            label: "",
            cell: (r) => (
              <ActionForm
                path={`/duty-rates/${r.id}`}
                method="DELETE"
                label="Remove"
                tone="danger"
                confirm={{
                  title: `Remove the duty for ${r.hs_code}?`,
                  text: "Estimates stop counting it. Finished costs stay as they are.",
                  action: "Remove duty",
                  keep: "Keep duty",
                }}
              />
            ),
          },
        ]}
      />
      <ActionForm
        path="/duty-rates"
        label="Set the duty for a code"
        submit="Save duty"
        fields={[
          {
            name: "hs_code",
            label: "Customs code",
            required: true,
            placeholder: "7117.19",
            help: "A short code also covers the longer codes that start with it. The same code again replaces the old duty.",
          },
          { name: "duty_bp", label: "Duty, percent of the value", type: "percent", required: true },
          { name: "confirmed_on", label: "Confirmed on", type: "date", value: today(), required: true },
          { name: "note", label: "Who confirmed it", placeholder: "Name of the broker" },
        ]}
      />
    </div>
  );
}
