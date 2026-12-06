import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2, PackagePlus, RefreshCw } from "lucide-react";
import { SHIPMENT_STATUSES } from "@/data/shipments";
import { opsCreateShipment, opsNextTrackingNumber } from "@/lib/shippy.functions";
import { OpsCard, OpsNotice, opsField, opsHint, opsLabel, opsPrimary, opsSecondary } from "./OpsUi";

const MODES = ["Air Freight", "Sea Freight", "Road Freight"];

const initialForm = {
  number: "",
  status: "Order Confirmed",
  mode: "Air Freight",
  originLabel: "",
  destinationLabel: "",
  weightKg: "1",
  pieces: "1",
  dimensions: "",
  expectedAt: "",
  senderName: "",
  senderPhone: "",
  recipientName: "",
  recipientPhone: "",
  recipientEmail: "",
  comment: "",
  feeAmount: "",
  feeNote: "",
};

export function OpsNewShipmentTab({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [form, setForm] = useState(initialForm);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [generating, setGenerating] = useState(false);

  const set = (key: keyof typeof initialForm, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const generate = useCallback(
    async (replace: boolean) => {
      setGenerating(true);
      try {
        const result = await opsNextTrackingNumber({ data: { token } });
        setForm((current) =>
          replace || !current.number ? { ...current, number: result.number } : current,
        );
      } catch (err) {
        if (/unauthor/i.test((err as Error).message)) onExpired();
      } finally {
        setGenerating(false);
      }
    },
    [token, onExpired],
  );

  // Every new shipment starts with a number the store has never used.
  useEffect(() => {
    generate(true);
  }, [generate]);

  return (
    <OpsCard
      title="Add tracking"
      icon={PackagePlus}
      description="Register a shipment so its tracking number works on the public tracking page. The recipient is emailed automatically."
    >
      <form
        className="space-y-6"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setNotice("");
          setError("");
          setCreated(null);
          try {
            const result = await opsCreateShipment({
              data: {
                token,
                number: form.number,
                status: form.status,
                mode: form.mode,
                originLabel: form.originLabel,
                destinationLabel: form.destinationLabel,
                weightKg: Number(form.weightKg),
                pieces: Number(form.pieces),
                dimensions: form.dimensions,
                expectedAt: form.expectedAt,
                senderName: form.senderName,
                senderPhone: form.senderPhone,
                recipientName: form.recipientName,
                recipientPhone: form.recipientPhone,
                recipientEmail: form.recipientEmail,
                comment: form.comment,
                feeAmount: form.feeAmount,
                feeNote: form.feeNote,
              },
            });
            if (!result.ok) {
              setError(result.message);
              return;
            }
            setCreated(result.shipment.trackingNumber);
            setNotice(`Tracking ${result.shipment.trackingNumber} is now live.`);
            // Leave the number blank instead of showing a fresh one: the field
            // must never display a different number from the one just created.
            setForm({ ...initialForm, status: form.status, mode: form.mode });
          } catch (err) {
            const message = (err as Error).message;
            if (/unauthor/i.test(message)) onExpired();
            setError(message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <fieldset className="space-y-4">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Shipment
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={`${opsLabel} sm:col-span-2`}>
              Tracking number
              <div className="mt-1.5 flex gap-2">
                <input
                  value={form.number}
                  onChange={(event) => set("number", event.target.value)}
                  placeholder="Auto-generated"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold tracking-wide text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                />
                <button
                  type="button"
                  onClick={() => generate(true)}
                  disabled={generating}
                  className={`${opsSecondary} shrink-0`}
                >
                  {generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Generate
                </button>
              </div>
              <span className={opsHint}>
                Generated from the prefix and length set in Settings. Leave it blank and one is
                created for you — duplicates are never issued.
              </span>
            </label>
            <label className={opsLabel}>
              Status
              <select
                value={form.status}
                onChange={(event) => set("status", event.target.value)}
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
              Delivery mode
              <select
                value={form.mode}
                onChange={(event) => set("mode", event.target.value)}
                className={opsField}
              >
                {MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>
            <label className={opsLabel}>
              Weight (kg)
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.weightKg}
                onChange={(event) => set("weightKg", event.target.value)}
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Pieces
              <input
                type="number"
                min="1"
                value={form.pieces}
                onChange={(event) => set("pieces", event.target.value)}
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Dimensions
              <input
                value={form.dimensions}
                onChange={(event) => set("dimensions", event.target.value)}
                placeholder="e.g. 60 × 40 × 40 cm"
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Expected delivery
              <input
                type="date"
                value={form.expectedAt}
                onChange={(event) => set("expectedAt", event.target.value)}
                className={opsField}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-slate-100 pt-5">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Route
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={opsLabel}>
              Origin location
              <input
                required
                value={form.originLabel}
                onChange={(event) => set("originLabel", event.target.value)}
                placeholder="e.g. Douala, Cameroon"
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Destination location
              <input
                required
                value={form.destinationLabel}
                onChange={(event) => set("destinationLabel", event.target.value)}
                placeholder="e.g. Lagos, Nigeria"
                className={opsField}
              />
            </label>
          </div>
          <p className={opsHint}>
            Type any city and country worldwide — we place both points on the live map
            automatically.
          </p>
        </fieldset>

        <fieldset className="space-y-4 border-t border-slate-100 pt-5">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Shipping fee
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={opsLabel}>
              Shipping fee (USD)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.feeAmount}
                onChange={(event) => set("feeAmount", event.target.value)}
                placeholder="e.g. 350.00"
                className={opsField}
              />
              <span className={opsHint}>
                Shown on the customer's tracking page invoice. Leave blank to quote later.
              </span>
            </label>
            <label className={opsLabel}>
              Fee description
              <input
                value={form.feeNote}
                onChange={(event) => set("feeNote", event.target.value)}
                placeholder="e.g. Air freight + customs clearance"
                className={opsField}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-slate-100 pt-5">
          <legend className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Contacts
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={opsLabel}>
              Sender name
              <input
                value={form.senderName}
                onChange={(event) => set("senderName", event.target.value)}
                placeholder="e.g. Adaeze Okafor"
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Sender phone
              <input
                value={form.senderPhone}
                onChange={(event) => set("senderPhone", event.target.value)}
                placeholder="e.g. +234 802 555 0114"
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Recipient name
              <input
                value={form.recipientName}
                onChange={(event) => set("recipientName", event.target.value)}
                placeholder="e.g. James Whitfield"
                className={opsField}
              />
            </label>
            <label className={opsLabel}>
              Recipient phone
              <input
                value={form.recipientPhone}
                onChange={(event) => set("recipientPhone", event.target.value)}
                placeholder="e.g. +44 7700 900123"
                className={opsField}
              />
            </label>
            <label className={`${opsLabel} sm:col-span-2`}>
              Recipient email
              <input
                type="email"
                value={form.recipientEmail}
                onChange={(event) => set("recipientEmail", event.target.value)}
                placeholder="buyer@example.com"
                className={opsField}
              />
            </label>
            <label className={`${opsLabel} sm:col-span-2`}>
              First update note
              <input
                value={form.comment}
                onChange={(event) => set("comment", event.target.value)}
                placeholder="e.g. Shipment registered and awaiting pickup"
                className={opsField}
              />
            </label>
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
          <button type="submit" disabled={busy || generating} className={opsPrimary}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PackagePlus className="h-4 w-4" />
            )}
            Add shipment
          </button>
          {created && (
            <Link
              to="/trackingresult"
              search={{ number: created }}
              className="text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Open tracking page
            </Link>
          )}
        </div>
        {notice && <OpsNotice tone="success">{notice}</OpsNotice>}
        {error && <OpsNotice tone="error">{error}</OpsNotice>}
      </form>
    </OpsCard>
  );
}
