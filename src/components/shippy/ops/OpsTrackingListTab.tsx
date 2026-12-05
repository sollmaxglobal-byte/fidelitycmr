import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardList, RefreshCw } from "lucide-react";
import { opsOverview } from "@/lib/shippy.functions";
import { formatMoney, formatStamp } from "@/lib/shippy-format";
import { OpsCard, OpsNotice, OpsStat, StatusBadge, opsField, opsSecondary } from "./OpsUi";

type Overview = Awaited<ReturnType<typeof opsOverview>>;
type Row = Overview["shipments"][number];

/**
 * Read-only list of every tracking number created in the console, so the
 * operations team can look up and open any shipment's tracking page.
 */
export function OpsTrackingListTab({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    setBusy(true);
    setNotice("");
    try {
      const data = await opsOverview({ data: { token } });
      setRows(data.shipments);
    } catch (error) {
      const message = (error as Error).message;
      if (/unauthor/i.test(message)) {
        onExpired();
        return;
      }
      setNotice(message);
    } finally {
      setBusy(false);
    }
  }, [token, onExpired]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!rows) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading tracking list…</p>;
  }

  const term = query.trim().toLowerCase();
  const visible = term
    ? rows.filter((row) =>
        [row.trackingNumber, row.status, row.origin, row.destination]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
    : rows;
  const delivered = rows.filter((row) => row.status === "Delivered").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <OpsStat label="Created" value={String(rows.length)} />
        <OpsStat label="In transit" value={String(rows.length - delivered)} />
        <OpsStat label="Delivered" value={String(delivered)} />
      </div>

      <OpsCard
        title="All tracking numbers"
        icon={ClipboardList}
        description="Every tracking number created in the console, newest first."
        actions={
          <button type="button" onClick={refresh} disabled={busy} className={opsSecondary}>
            <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} /> Refresh
          </button>
        }
      >
        <label className="block text-sm font-medium text-slate-700">
          Search
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tracking number, route or status"
            className={opsField}
          />
        </label>

        {notice && (
          <div className="mt-4">
            <OpsNotice tone="error">{notice}</OpsNotice>
          </div>
        )}

        <ul className="mt-4 divide-y divide-slate-100">
          {visible.length === 0 && (
            <li className="py-8 text-center text-sm text-slate-500">
              {rows.length === 0
                ? "No tracking numbers yet. Create one in the Add tracking tab."
                : `No tracking number matches “${query.trim()}”.`}
            </li>
          )}
          {visible.map((row) => (
            <li key={row.trackingNumber} className="py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-all font-semibold text-slate-900">{row.trackingNumber}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {row.origin} → {row.destination}
                  </p>
                </div>
                <StatusBadge status={row.status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>Created {formatStamp(row.createdAt)}</span>
                <span>Updated {formatStamp(row.updatedAt)}</span>
                <span>
                  {row.events} update{row.events === 1 ? "" : "s"}
                </span>
                <span>
                  {row.subscribers} subscriber{row.subscribers === 1 ? "" : "s"}
                </span>
                <span>{row.fee > 0 ? `$${formatMoney(row.fee)}` : "No fee quoted"}</span>
                <Link
                  to="/trackingresult"
                  search={{ number: row.trackingNumber }}
                  className="font-medium text-slate-700 underline-offset-2 hover:text-slate-900 hover:underline"
                >
                  View tracking
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </OpsCard>
    </div>
  );
}
