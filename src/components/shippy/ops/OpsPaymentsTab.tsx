import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2, Wallet } from "lucide-react";
import { opsSavePayments, opsSettings } from "@/lib/shippy.functions";
import { OpsCard, OpsNotice, opsField, opsHint, opsLabel, opsPrimary, opsSecondary } from "./OpsUi";

type PaymentMethod = { id: string; name: string; details: string; enabled: boolean };

/**
 * Lets the operations team decide which payment methods customers see on the
 * tracking page invoice. Methods can be added, edited, switched off and removed.
 */
export function OpsPaymentsTab({ token, onExpired }: { token: string; onExpired: () => void }) {
  const [methods, setMethods] = useState<PaymentMethod[] | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await opsSettings({ data: { token } });
        if (!cancelled) setMethods(data.paymentMethods ?? []);
      } catch {
        onExpired();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, onExpired]);

  if (!methods) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading payment methods…</p>;
  }

  const patch = (id: string, changes: Partial<PaymentMethod>) =>
    setMethods((current) =>
      current
        ? current.map((method) => (method.id === id ? { ...method, ...changes } : method))
        : current,
    );

  const addMethod = () =>
    setMethods((current) =>
      current
        ? [...current, { id: `method-${Date.now()}`, name: "", details: "", enabled: true }]
        : current,
    );

  const removeMethod = (id: string) =>
    setMethods((current) => (current ? current.filter((method) => method.id !== id) : current));

  const enabledCount = methods.filter((method) => method.enabled && method.name.trim()).length;

  return (
    <form
      className="space-y-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setNotice("");
        setError("");
        try {
          const result = await opsSavePayments({ data: { token, methods } });
          setMethods(result.methods);
          setNotice("Payment methods saved.");
        } catch (err) {
          const message = (err as Error).message;
          if (/unauthor/i.test(message)) onExpired();
          setError(message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <OpsCard
        title="Payment methods"
        icon={Wallet}
        description="Enabled methods appear on the tracking page invoice whenever a fee is due."
        actions={
          <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
            {enabledCount} visible to customers
          </span>
        }
      >
        <ul className="space-y-3">
          {methods.length === 0 && (
            <li className="rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
              No payment methods yet. Add one below.
            </li>
          )}
          {methods.map((method) => (
            <li key={method.id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                  <label className={opsLabel}>
                    Method name
                    <input
                      value={method.name}
                      onChange={(event) => patch(method.id, { name: event.target.value })}
                      placeholder="e.g. Bank transfer"
                      className={opsField}
                    />
                  </label>
                  <label className={`${opsLabel} sm:col-span-2`}>
                    Payment details
                    <textarea
                      rows={2}
                      value={method.details}
                      onChange={(event) => patch(method.id, { details: event.target.value })}
                      placeholder="e.g. Bank: Afriland First Bank · Account: 10005 00012 3456789 · Name: Navora Logistics"
                      className={`${opsField} resize-y`}
                    />
                  </label>
                </div>
                <div className="flex items-center justify-end gap-3 sm:flex-col sm:items-end">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={method.enabled}
                    aria-label={`Show ${method.name || "payment method"} to customers`}
                    onClick={() => patch(method.id, { enabled: !method.enabled })}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      method.enabled ? "bg-slate-900" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        method.enabled ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMethod(method.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
              <p className={opsHint}>
                {method.enabled ? "Visible on the tracking page" : "Hidden from customers"}
              </p>
            </li>
          ))}
        </ul>

        <button type="button" onClick={addMethod} className={`${opsSecondary} mt-4`}>
          <Plus className="h-4 w-4" /> Add payment method
        </button>
      </OpsCard>

      <div className="space-y-3">
        <button type="submit" disabled={busy} className={opsPrimary}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save payment methods
        </button>
        {notice && <OpsNotice tone="success">{notice}</OpsNotice>}
        {error && <OpsNotice tone="error">{error}</OpsNotice>}
      </div>
    </form>
  );
}
