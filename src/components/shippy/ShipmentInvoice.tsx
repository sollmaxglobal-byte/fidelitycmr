import { BadgeCheck, Clock, MapPin, Printer } from "lucide-react";
import { NavoraMark } from "@/components/shippy/NavoraLogo";
import type { Shipment } from "@/data/shipments";
import type { PaymentMethod } from "@/lib/shippy-settings.server";
import { buildInvoice } from "@/lib/invoice";
import { formatDate, formatMoney, formatStamp } from "@/lib/shippy-format";
import { useSiteName } from "@/hooks/useSiteName";

const PAYMENT_STATUS: Record<string, { label: string; className: string }> = {
  due: { label: "Payment due", className: "bg-amber-100 text-amber-700" },
  quote: { label: "Awaiting quote", className: "bg-slate-100 text-slate-700" },
};

/**
 * Professional shipment invoice shown on the public tracking page.
 * The fee comes from the operations console and every field bound to the
 * shipment record refreshes with the page's live polling, so the invoice
 * follows the shipment as the team publishes updates.
 */
export function ShipmentInvoice({
  shipment,
  syncedAt,
  methods = [],
}: {
  shipment: Shipment;
  syncedAt: number;
  methods?: PaymentMethod[];
}) {
  const siteName = useSiteName();
  const invoice = buildInvoice(shipment);
  const paymentStatus = PAYMENT_STATUS[invoice.status];

  const printInvoice = () => {
    document.body.classList.add("print-invoice-only");
    window.print();
    window.setTimeout(() => document.body.classList.remove("print-invoice-only"), 800);
  };

  return (
    <section
      id="invoice"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 bg-slate-900 px-6 py-5 text-white">
        <div className="flex items-center gap-3">
          <NavoraMark variant="light" className="h-10 w-10" />
          <div>
            <p className="text-lg font-bold leading-tight">{siteName}</p>
            <p className="text-xs text-slate-300">
              Global freight, courier &amp; customs clearance
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Invoice
          </p>
          <p className="mt-1 font-mono text-lg font-bold">{invoice.number}</p>
          <p className="text-xs text-slate-300">Issued {formatDate(invoice.issuedAt)}</p>
        </div>
      </div>

      <div className="grid gap-6 border-b border-slate-100 px-6 py-5 sm:grid-cols-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Billed to
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{shipment.recipient.name}</p>
          <p className="text-sm text-slate-600">{shipment.recipient.address}</p>
          <p className="text-sm text-slate-600">{shipment.recipient.phone}</p>
          {shipment.recipient.email && (
            <p className="break-all text-sm text-slate-600">{shipment.recipient.email}</p>
          )}
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Shipment
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            {shipment.trackingNumber}
          </p>
          <p className="text-sm text-slate-600">
            {shipment.mode} · {shipment.pieces} pcs · {shipment.weightKg} kg
          </p>
          <p className="text-sm text-slate-600">
            {shipment.origin.label} → {shipment.destination.label}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Payment
          </p>
          <span
            className={`mt-1 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${paymentStatus.className}`}
          >
            {paymentStatus.label}
          </span>
          <p className="mt-2 text-sm text-slate-600">
            Customs duty {shipment.dutyPaid ? "settled" : "outstanding"}
          </p>
        </div>
      </div>

      <div className="px-6 py-5">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wide text-slate-500">
              <th className="pb-2 font-semibold">Description</th>
              <th className="pb-2 font-semibold">Details</th>
              <th className="pb-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoice.lines.map((line) => (
              <tr key={line.label}>
                <td className="py-3 font-medium text-slate-900">{line.label}</td>
                <td className="py-3 text-slate-600">{line.detail}</td>
                <td className="py-3 text-right font-semibold tabular-nums text-slate-900">
                  ${formatMoney(line.amount)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={2} className="pt-4 text-right text-sm font-semibold text-slate-600">
                Total
              </td>
              <td className="pt-4 text-right text-xl font-bold tabular-nums text-slate-900">
                ${formatMoney(invoice.total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {invoice.status === "due" && methods.length > 0 && (
        <div className="border-t border-slate-100 px-6 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            How to pay
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {methods.map((method) => (
              <li
                key={method.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <p className="text-sm font-semibold text-slate-900">{method.name}</p>
                {method.details && (
                  <p className="mt-0.5 whitespace-pre-line break-words text-xs text-slate-600">
                    {method.details}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500">
            Quote invoice {invoice.number} with your payment.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
            <span className="shippy-live-dot" /> Live invoice
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-4 w-4 text-blue-600" /> {shipment.status}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-blue-600" /> {shipment.current.label}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-blue-600" /> Updated {formatStamp(shipment.updatedAt)}
          </span>
        </div>
        <button
          type="button"
          onClick={printInvoice}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" /> Print invoice
        </button>
      </div>

      <p className="px-6 pb-4 text-xs text-slate-500">
        This invoice updates automatically with the live shipment status — last checked{" "}
        {formatStamp(new Date(syncedAt).toISOString())}.
      </p>
    </section>
  );
}
