import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, ClipboardList, Mail, RefreshCw } from "lucide-react";
import { SHIPMENT_STATUSES } from "@/data/shipments";
import { opsAddUpdate, opsOverview } from "@/lib/shippy.functions";
import { formatMoney, formatStamp } from "@/lib/shippy-format";
import {
  OpsCard,
  OpsNotice,
  OpsStat,
  StatusBadge,
  opsField,
  opsHint,
  opsLabel,
  opsPrimary,
  opsSecondary,
} from "./OpsUi";

type Overview = Awaited<ReturnType<typeof opsOverview>>;

export function OpsOverviewTab({
  token,
  onExpired,
  onOpenTrackingList,
}: {
  token: string;
  onExpired: () => void;
  onOpenTrackingList?: () => void;
}) {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [selected, setSelected] = useState("");
  const [update, setUpdate] = useState({
    status: "On The Way",
    location: "",
    comment: "",
    feeAmount: "",
    feeNote: "",
  });
  const [notice, setNotice] = useState("");
  const [noticeTone, setNoticeTone] = useState<"success" | "error">("success");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(
    async (activeToken: string) => {
      try {
        const data = await opsOverview({ data: { token: activeToken } });
        setOverview(data);
        setSelected((current) =>
          data.shipments.some((shipment) => shipment.trackingNumber === current)
            ? current
            : (data.shipments[0]?.trackingNumber ?? ""),
        );
      } catch {
        onExpired();
      }
    },
    [onExpired],
  );

  useEffect(() => {
    refresh(token);
  }, [token, refresh]);

  if (!overview) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading shipments…</p>;
  }

  const totalFees = overview.shipments.reduce((sum, shipment) => sum + shipment.fee, 0);
  const totalSubscribers = overview.shipments.reduce(
    (sum, shipment) => sum + shipment.subscribers,
    0,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OpsStat label="Shipments" value={String(overview.shipments.length)} />
        <OpsStat label="Fees quoted" value={`$${formatMoney(totalFees)}`} />
        <OpsStat label="Subscribers" value={String(totalSubscribers)} />
        <OpsStat
          label="Notifications"
          value={String(overview.outbox.length)}
          hint="Last 12 shown"
        />
      </div>

      <OpsCard
        title="Shipments"
        description="Select a shipment to publish its next tracking update."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {onOpenTrackingList && (
              <button type="button" onClick={onOpenTrackingList} className={opsPrimary}>
                <ClipboardList className="h-4 w-4" /> Tracking list
              </button>
            )}
            <button type="button" onClick={() => refresh(token)} className={opsSecondary}>
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
        }
      >
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="pb-2 pr-4 font-medium">Tracking</th>
                <th className="pb-2 pr-4 font-medium">Status</th>
                <th className="hidden pb-2 pr-4 font-medium sm:table-cell">Route</th>
                <th className="hidden pb-2 pr-4 font-medium sm:table-cell">Fee</th>
                <th className="hidden pb-2 font-medium sm:table-cell">Subscribers</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overview.shipments.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                    No shipments yet. Create one in the Add tracking tab.
                  </td>
                </tr>
              )}
              {overview.shipments.map((shipment) => (
                <tr
                  key={shipment.trackingNumber}
                  onClick={() => setSelected(shipment.trackingNumber)}
                  className={`cursor-pointer transition-colors ${
                    selected === shipment.trackingNumber ? "bg-slate-50" : "hover:bg-slate-50/60"
                  }`}
                >
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-slate-900">{shipment.trackingNumber}</p>
                    <p className="mt-0.5 text-xs text-slate-500 sm:hidden">
                      {shipment.origin} → {shipment.destination}
                      {shipment.fee > 0 ? ` · $${formatMoney(shipment.fee)}` : ""}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge status={shipment.status} />
                  </td>
                  <td className="hidden py-3 pr-4 text-slate-600 sm:table-cell">
                    {shipment.origin} → {shipment.destination}
                  </td>
                  <td className="hidden py-3 pr-4 font-medium tabular-nums text-slate-900 sm:table-cell">
                    {shipment.fee > 0 ? `$${formatMoney(shipment.fee)}` : "—"}
                  </td>
                  <td className="hidden py-3 tabular-nums text-slate-600 sm:table-cell">
                    {shipment.subscribers}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </OpsCard>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <OpsCard
            title={selected ? `New update · ${selected}` : "Publish a tracking update"}
            description="Publishing an update emails the receiver and every subscribed customer automatically."
          >
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={async (event) => {
                event.preventDefault();
                setNotice("");
                setBusy(true);
                try {
                  const result = await opsAddUpdate({
                    data: {
                      token,
                      number: selected,
                      status: update.status,
                      location: update.location,
                      comment: update.comment,
                      feeAmount: update.feeAmount,
                      feeNote: update.feeNote,
                    },
                  });
                  if (!result.ok) {
                    setNoticeTone("error");
                    setNotice(result.message);
                    return;
                  }
                  setNoticeTone("success");
                  setNotice(
                    `Update published. ${result.notified} subscriber${
                      result.notified === 1 ? "" : "s"
                    } notified by email.`,
                  );
                  setUpdate({
                    status: update.status,
                    location: "",
                    comment: "",
                    feeAmount: "",
                    feeNote: "",
                  });
                  refresh(token);
                } catch (err) {
                  const message = (err as Error).message;
                  if (/unauthor/i.test(message)) onExpired();
                  setNoticeTone("error");
                  setNotice(message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label className={opsLabel}>
                Status
                <select
                  value={update.status}
                  onChange={(event) => setUpdate({ ...update, status: event.target.value })}
                  className={opsField}
                >
                  {SHIPMENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <label className={opsLabel}>
                Location
                <input
                  placeholder="e.g. Accra, Ghana"
                  value={update.location}
                  onChange={(event) => setUpdate({ ...update, location: event.target.value })}
                  className={opsField}
                />
                <span className={opsHint}>
                  Type any city and country — the live map moves to the location you enter.
                </span>
              </label>
              <label className={`${opsLabel} sm:col-span-2`}>
                Comment
                <input
                  placeholder="e.g. Out for final delivery"
                  value={update.comment}
                  onChange={(event) => setUpdate({ ...update, comment: event.target.value })}
                  className={opsField}
                />
              </label>
              <label className={opsLabel}>
                Shipping fee (USD)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Leave blank to keep the current fee"
                  value={update.feeAmount}
                  onChange={(event) => setUpdate({ ...update, feeAmount: event.target.value })}
                  className={opsField}
                />
                <span className={opsHint}>
                  Entering an amount updates the fee on the customer's invoice.
                </span>
              </label>
              <label className={opsLabel}>
                Fee description
                <input
                  placeholder="e.g. Air freight + customs clearance"
                  value={update.feeNote}
                  onChange={(event) => setUpdate({ ...update, feeNote: event.target.value })}
                  className={opsField}
                />
              </label>
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <button type="submit" disabled={busy || !selected} className={opsPrimary}>
                  <CheckCircle2 className="h-4 w-4" /> Publish update
                </button>
                {selected && (
                  <Link
                    to="/trackingresult"
                    search={{ number: selected }}
                    className="text-sm font-medium text-slate-600 hover:text-slate-900"
                  >
                    View tracking page
                  </Link>
                )}
              </div>
              {notice && (
                <div className="sm:col-span-2">
                  <OpsNotice tone={noticeTone}>{notice}</OpsNotice>
                </div>
              )}
            </form>
          </OpsCard>
        </div>

        <OpsCard
          title="Notification log"
          icon={Mail}
          description="Every update emails the receiver and all subscribers of that shipment."
        >
          <ul className="space-y-3">
            {overview.outbox.length === 0 && (
              <li className="text-sm text-slate-500">No notifications sent yet.</li>
            )}
            {overview.outbox.map((mail) => (
              <li key={mail.id} className="rounded-lg border border-slate-200 p-3">
                <p className="text-sm font-medium text-slate-900">{mail.subject}</p>
                <p className="mt-0.5 break-all text-xs text-slate-500">
                  {mail.to} · {formatStamp(mail.createdAt)}
                </p>
                <span
                  className={`mt-2 inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    mail.status === "sent"
                      ? "bg-emerald-50 text-emerald-700"
                      : mail.status === "failed"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {mail.status === "queued" ? "queued (SMTP not configured)" : mail.status}
                </span>
              </li>
            ))}
          </ul>
        </OpsCard>
      </div>
    </div>
  );
}
