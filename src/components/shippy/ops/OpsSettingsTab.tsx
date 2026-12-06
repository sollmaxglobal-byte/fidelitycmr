import { useEffect, useState } from "react";
import {
  ExternalLink,
  Globe2,
  Hash,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Send,
  Settings2,
  Trash2,
} from "lucide-react";
import { opsSaveSettings, opsSendTestEmail, opsSettings } from "@/lib/shippy.functions";
import { OpsCard, OpsNotice, opsField, opsHint, opsLabel, opsPrimary, opsSecondary } from "./OpsUi";

type Settings = Awaited<ReturnType<typeof opsSettings>>;
type FormState = Settings & { newPassword: string; smtpPassword: string };

export function OpsSettingsTab({
  token,
  onExpired,
  onToken,
  onSiteName,
}: {
  token: string;
  onExpired: () => void;
  onToken: (token: string) => void;
  onSiteName?: (name: string) => void;
}) {
  const [form, setForm] = useState<FormState | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [testTo, setTestTo] = useState("");
  const [testBusy, setTestBusy] = useState(false);
  const [testResult, setTestResult] = useState<{ tone: "success" | "error"; text: string } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await opsSettings({ data: { token } });
        if (!cancelled) {
          setForm({ ...data, newPassword: "", smtpPassword: "" });
          setTestTo(data.adminEmail);
        }
      } catch {
        onExpired();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, onExpired]);

  if (!form) {
    return <p className="py-10 text-center text-sm text-slate-500">Loading settings…</p>;
  }

  const set = (key: keyof FormState, value: string | number) =>
    setForm((current) => (current ? { ...current, [key]: value } : current));

  const setPhone = (index: number, key: "label" | "number", value: string) =>
    setForm((current) =>
      current
        ? {
            ...current,
            supportPhones: current.supportPhones.map((phone, position) =>
              position === index ? { ...phone, [key]: value } : phone,
            ),
          }
        : current,
    );

  const addPhone = () =>
    setForm((current) =>
      current
        ? {
            ...current,
            supportPhones: [
              ...current.supportPhones,
              { id: `phone-${Date.now()}`, label: "", number: "" },
            ],
          }
        : current,
    );

  const removePhone = (index: number) =>
    setForm((current) =>
      current
        ? {
            ...current,
            supportPhones: current.supportPhones.filter((_, position) => position !== index),
          }
        : current,
    );

  const sendTest = async () => {
    setTestResult(null);
    setTestBusy(true);
    try {
      const result = await opsSendTestEmail({ data: { token, to: testTo } });
      if (result.ok) {
        setTestResult({ tone: "success", text: `Test email sent to ${testTo}.` });
      } else if (result.status === "queued") {
        setTestResult({
          tone: "error",
          text: "No SMTP server saved yet — fill in the fields above, save, then try again.",
        });
      } else {
        setTestResult({
          tone: "error",
          text: `Could not send: ${result.error ?? "unknown error"}`,
        });
      }
    } catch (err) {
      const message = (err as Error).message;
      if (/unauthor/i.test(message)) onExpired();
      setTestResult({ tone: "error", text: message });
    } finally {
      setTestBusy(false);
    }
  };

  const propertyId = form.tawkPropertyId.trim();
  const widgetId = form.tawkWidgetId.trim() || "default";
  const chatStatus = !form.tawkEnabled
    ? {
        text: "Live chat is off — visitors won't see the chat bubble.",
        className: "bg-slate-100 text-slate-600",
      }
    : propertyId
      ? {
          text: "Live chat is on — the chat bubble appears on the public site.",
          className: "bg-emerald-50 text-emerald-700",
        }
      : {
          text: "Add your Tawk.to Property ID below to activate the chat bubble.",
          className: "bg-amber-50 text-amber-700",
        };

  const prefix = (form.trackingPrefix || "NAV-").trim().toUpperCase();
  const maxLength = Number(form.trackingMaxLength) || 12;
  const sampleDigits = "4827310569".repeat(2);
  const exampleNumber = `${prefix}${sampleDigits.slice(0, Math.max(3, maxLength - prefix.length))}`;

  return (
    <form
      className="space-y-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setNotice("");
        setError("");
        try {
          const result = await opsSaveSettings({
            data: {
              token,
              siteName: form.siteName,
              trackingPrefix: form.trackingPrefix,
              trackingMaxLength: form.trackingMaxLength,
              adminEmail: form.adminEmail,
              emailFrom: form.emailFrom,
              contactEmail: form.contactEmail,
              tawkEnabled: form.tawkEnabled,
              tawkPropertyId: form.tawkPropertyId,
              tawkWidgetId: form.tawkWidgetId,
              supportPhones: form.supportPhones,
              smtpHost: form.smtpHost,
              smtpPort: form.smtpPort,
              smtpSecure: form.smtpSecure,
              smtpUser: form.smtpUser,
              smtpPassword: form.smtpPassword,
              newPassword: form.newPassword,
            },
          });
          onToken(result.token);
          onSiteName?.(result.siteName);
          setForm({
            ...form,
            newPassword: "",
            smtpPassword: "",
            smtpPasswordSet: result.smtpPasswordSet,
            siteName: result.siteName,
            trackingPrefix: result.trackingPrefix,
            trackingMaxLength: result.trackingMaxLength,
            supportPhones: result.supportPhones,
          });
          setNotice("Settings saved.");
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
        title="Website identity"
        icon={Globe2}
        description="The name customers see in the site header, footer, invoice and this console."
      >
        <label className={`${opsLabel} max-w-sm`}>
          Website name
          <input
            required
            value={form.siteName}
            onChange={(event) => set("siteName", event.target.value)}
            placeholder="e.g. Navora Logistics"
            className={opsField}
          />
        </label>
      </OpsCard>

      <OpsCard
        title="Tracking numbers"
        icon={Hash}
        description="How new shipments get their tracking number. Existing numbers never change."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={opsLabel}>
            Prefix
            <input
              value={form.trackingPrefix}
              onChange={(event) => set("trackingPrefix", event.target.value)}
              placeholder="e.g. NAV-"
              maxLength={8}
              className={opsField}
            />
            <span className={opsHint}>Up to 8 characters: letters, numbers and dashes.</span>
          </label>
          <label className={opsLabel}>
            Maximum length
            <input
              type="number"
              min={8}
              max={20}
              value={form.trackingMaxLength}
              onChange={(event) => set("trackingMaxLength", event.target.value)}
              className={opsField}
            />
            <span className={opsHint}>Total characters, prefix included (8–20).</span>
          </label>
        </div>
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
          Next number looks like{" "}
          <span className="font-semibold tracking-wide text-slate-900">{exampleNumber}</span>
        </p>
      </OpsCard>

      <OpsCard
        title="Admin access & contact"
        icon={Settings2}
        description="Console sign-in details and the inbox that receives contact messages."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={opsLabel}>
            Admin email
            <input
              type="email"
              required
              value={form.adminEmail}
              onChange={(event) => set("adminEmail", event.target.value)}
              className={opsField}
            />
          </label>
          <label className={opsLabel}>
            New password
            <input
              type="password"
              value={form.newPassword}
              onChange={(event) => set("newPassword", event.target.value)}
              placeholder="Leave blank to keep current password"
              className={opsField}
            />
          </label>
          <label className={opsLabel}>
            Contact form inbox
            <input
              type="email"
              value={form.contactEmail}
              onChange={(event) => set("contactEmail", event.target.value)}
              placeholder="support@yourdomain.com"
              className={opsField}
            />
          </label>
        </div>
      </OpsCard>

      <OpsCard
        title="Email delivery (SMTP)"
        icon={Mail}
        description="Tracking emails are sent through your own mail server. Customers get a professional email when a shipment is registered, on every tracking update, and when they subscribe."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={opsLabel}>
            SMTP host
            <input
              value={form.smtpHost}
              onChange={(event) => set("smtpHost", event.target.value)}
              placeholder="smtp.yourdomain.com"
              className={opsField}
            />
          </label>
          <label className={opsLabel}>
            Port
            <input
              type="number"
              min={1}
              max={65535}
              value={form.smtpPort}
              onChange={(event) => set("smtpPort", event.target.value)}
              className={opsField}
            />
            <span className={opsHint}>587 with STARTTLS, or 465 for TLS from the start.</span>
          </label>
          <label className={opsLabel}>
            Username
            <input
              value={form.smtpUser}
              onChange={(event) => set("smtpUser", event.target.value)}
              placeholder="updates@yourdomain.com"
              autoComplete="off"
              className={opsField}
            />
          </label>
          <label className={opsLabel}>
            Password
            <input
              type="password"
              value={form.smtpPassword}
              onChange={(event) => set("smtpPassword", event.target.value)}
              placeholder={
                form.smtpPasswordSet ? "Saved — leave blank to keep it" : "SMTP password"
              }
              className={opsField}
            />
          </label>
          <label className={opsLabel}>
            Notification from email
            <input
              value={form.emailFrom}
              onChange={(event) => set("emailFrom", event.target.value)}
              placeholder="Navora Logistics <updates@yourdomain.com>"
              className={opsField}
            />
            <span className={opsHint}>
              The sender customers see. Most mail servers require this address to belong to the
              account above.
            </span>
          </label>
          <label className={opsLabel}>
            Security
            <span className="mt-1.5 flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.smtpSecure}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, smtpSecure: event.target.checked } : current,
                  )
                }
                className="h-4 w-4 rounded border-slate-300"
              />
              TLS from the start (usually port 465)
            </span>
          </label>
        </div>
        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-900">Send a test email</p>
          <p className={opsHint}>Save your SMTP settings first, then check that delivery works.</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className={`${opsLabel} min-w-[220px] flex-1`}>
              Send to
              <input
                type="email"
                value={testTo}
                onChange={(event) => setTestTo(event.target.value)}
                placeholder="you@yourdomain.com"
                className={opsField}
              />
            </label>
            <button type="button" onClick={sendTest} disabled={testBusy} className={opsSecondary}>
              {testBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send test email
            </button>
          </div>
          {testResult && (
            <div className="mt-3">
              <OpsNotice tone={testResult.tone}>{testResult.text}</OpsNotice>
            </div>
          )}
        </div>
      </OpsCard>

      <OpsCard
        title="Support phone numbers"
        icon={Phone}
        description="Shown on the website so customers can call or send an SMS. Add every line your team answers."
      >
        <div className="space-y-3">
          {form.supportPhones.map((phone, index) => (
            <div
              key={phone.id}
              className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_auto]"
            >
              <label className={opsLabel}>
                Label
                <input
                  value={phone.label}
                  onChange={(event) => setPhone(index, "label", event.target.value)}
                  placeholder="e.g. Sales line"
                  className={opsField}
                />
              </label>
              <label className={opsLabel}>
                Phone number
                <input
                  type="tel"
                  value={phone.number}
                  onChange={(event) => setPhone(index, "number", event.target.value)}
                  placeholder="e.g. +1 619 555 0142"
                  className={opsField}
                />
              </label>
              <button
                type="button"
                onClick={() => removePhone(index)}
                aria-label={`Remove ${phone.number || "phone number"}`}
                className="inline-flex items-center justify-center self-end rounded-lg border border-slate-300 bg-white p-2 text-slate-500 transition hover:border-red-300 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button type="button" onClick={addPhone} className={opsSecondary}>
            <Plus className="h-4 w-4" /> Add another number
          </button>
          <span className={opsHint}>
            Each number gets one-tap Call and SMS links. Remove a line to hide it from the site.
          </span>
        </div>
      </OpsCard>

      <OpsCard
        title="Live chat (Tawk.to)"
        icon={MessageCircle}
        description="Turn the chat bubble on or off and connect your Tawk.to property."
      >
        <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div>
            <div className="text-sm font-medium text-slate-900">Enable live chat</div>
            <p className="text-xs text-slate-500">
              Shows the Tawk.to chat bubble on every public page of the site.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.tawkEnabled}
            aria-label="Enable live chat"
            onClick={() =>
              setForm((current) =>
                current ? { ...current, tawkEnabled: !current.tawkEnabled } : current,
              )
            }
            className={`relative mt-1 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              form.tawkEnabled ? "bg-slate-900" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                form.tawkEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        <p className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${chatStatus.className}`}>
          {chatStatus.text}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className={opsLabel}>
            Tawk.to property ID
            <input
              value={form.tawkPropertyId}
              onChange={(event) => set("tawkPropertyId", event.target.value)}
              placeholder="e.g. 66f1a2b3c4d5e6f7a8b9c0d1"
              className={opsField}
            />
          </label>
          <label className={opsLabel}>
            Tawk.to widget ID
            <input
              value={form.tawkWidgetId}
              onChange={(event) => set("tawkWidgetId", event.target.value)}
              placeholder="default"
              className={opsField}
            />
          </label>
        </div>

        {propertyId && (
          <p className="mt-3 break-all rounded-lg bg-slate-900 px-3 py-2 font-mono text-xs text-slate-100">
            https://embed.tawk.to/{propertyId}/{widgetId}
          </p>
        )}

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Where to find your IDs
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-slate-600">
            <li>Sign in at dashboard.tawk.to.</li>
            <li>Open Administration → Chat Widget.</li>
            <li>Copy the Property ID and Widget ID into the fields above.</li>
            <li>Save — the chat bubble appears on the public site right away.</li>
          </ol>
          <a
            href="https://dashboard.tawk.to"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900"
          >
            Open Tawk.to dashboard <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </OpsCard>

      <div className="space-y-3">
        <button type="submit" disabled={busy} className={opsPrimary}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save settings
        </button>
        {notice && <OpsNotice tone="success">{notice}</OpsNotice>}
        {error && <OpsNotice tone="error">{error}</OpsNotice>}
      </div>
    </form>
  );
}
