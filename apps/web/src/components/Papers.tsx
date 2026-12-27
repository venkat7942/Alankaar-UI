/** The two papers customs always asks for, filled in from the shipment. */
export default function Papers({ id }: { id: string }) {
  return (
    <div className="stack tight">
      <p>Open each one, check every line, sign it, and upload the signed copy below.</p>
      <div className="row">
        <a className="btn plain" href={`/api/v1/shipments/${id}/commercial-invoice`} target="_blank" rel="noopener">
          Make the commercial invoice
        </a>
        <a className="btn plain" href={`/api/v1/shipments/${id}/packing-list`} target="_blank" rel="noopener">
          Make the packing list
        </a>
      </div>
    </div>
  );
}
