import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2, Wallet } from "lucide-react";
import { opsSavePayments, opsSettings } from "@/lib/shippy.functions";

type PaymentMethod = { id: string; name: string; details: string; enabled: boolean };

const field =
  "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200";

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
      current ? current.map((method) => (method.id === id ? { ...method, ...changes } : method)) : current,
    );

  const addMethod = () =>
    setMethods((current) =>
      current
        ? [
            ...current,
            { id: `method-${Date.now()}`, name: "", details: "", enabled: true },
          ]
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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Wallet className="h-5 w-5 text-blue-600" /> Payment methods
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Turn payment methods on or off and edit the details customers see. Enabled methods
          appear on the tracking page invoice whenever a fee is due.
        </p>

        <p className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {enabledCount} method{enabledCount === 1 ? "" : "s"} visible to customers
        </p>

        <ul className="mt-5 space-y-3">
          {methods.length === 0 && (
            <li className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
              No payment methods yet. Add one below.
            </li>
          )}
          {methods.map((method) => (
            <li key={method.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start gap-4">
                <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                  <label className="text-sm text-slate-600">
                    Method name
                    <input
                      value={method.name}
                      onChange={(event) => patch(method.id, { name: event.target.value })}
                      placeholder="e.g. Bank transfer"
                      className={`${field} mt-1`}
                    />
                  </label>
                  <label className="text-sm text-slate-600 sm:col-span-2">
                    Payment details
                    <textarea
                      rows={2}
                      value={method.details}
                      onChange={(event) => patch(method.id, { details: event.target.value })}
                      placeholder="e.g. Bank: Afriland First Bank · Account: 10005 00012 3456789 · Name: Navora Logistics"
                      className={`${field} mt-1 resize-y`}
                    />
                  </label>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={method.enabled}
                    aria-label={`Show ${method.name || "payment method"} to customers`}
                    onClick={() => patch(method.id, { enabled: !method.enabled })}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      method.enabled ? "bg-blue-600" : "bg-slate-300"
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xs font-medium text-slate-500">
                {method.enabled ? "Visible on the tracking page" : "Hidden from customers"}
              </p>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={addMethod}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" /> Add payment method
        </button>
      </div>

      <div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save payment methods
        </button>
        {notice && <p className="mt-3 text-sm text-emerald-700">{notice}</p>}
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </form>
  );
}
