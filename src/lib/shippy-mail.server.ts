import type { Shipment, ShipmentStatus, TrackingEvent } from "@/data/shipments";
import { formatDate, formatStamp } from "@/lib/shippy-format";

export type MailResult = { status: "sent" | "queued" | "failed"; error?: string };

const FALLBACK_FROM = "Navora Logistics <onboarding@resend.dev>";

const INK = "#0f172a";
const MUTED = "#64748b";
const SOFT = "#f8fafc";
const LINE = "#e2e8f0";
const ACCENT = "#2563eb";
const FONT = "'Segoe UI',Helvetica,Arial,sans-serif";

const PROGRESS_STEPS: ShipmentStatus[] = [
  "Order Confirmed",
  "Picked by Courier",
  "On The Way",
  "Delivered",
];

const STATUS_TONE: Record<ShipmentStatus, { bg: string; ink: string }> = {
  "Order Confirmed": { bg: "#f1f5f9", ink: "#334155" },
  "Picked by Courier": { bg: "#eef2ff", ink: "#4338ca" },
  "On The Way": { bg: "#eff6ff", ink: "#1d4ed8" },
  "Custom Hold": { bg: "#fffbeb", ink: "#b45309" },
  Delivered: { bg: "#ecfdf5", ink: "#047857" },
};

/**
 * Delivers an email through Resend when RESEND_API_KEY is configured.
 * Without a provider key the message is kept as "queued" so the operations
 * dashboard can show exactly what would have been sent.
 */
export async function deliverMail(opts: {
  to: string;
  subject: string;
  html: string;
}): Promise<MailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { status: "queued" };

  try {
    const { adminCredentials } = await import("@/lib/shippy-settings.server");
    const from = (await adminCredentials()).emailFrom || FALLBACK_FROM;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html: opts.html }),
    });
    if (!res.ok) {
      return { status: "failed", error: `Provider responded ${res.status}` };
    }
    return { status: "sent" };
  } catch (error) {
    return { status: "failed", error: (error as Error).message };
  }
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function siteBase() {
  const envUrl = (process.env.SHIPPY_SITE_URL || "").trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");
  const { readSettings } = await import("@/lib/shippy-settings.server");
  const { siteUrl } = await readSettings();
  return siteUrl.trim().replace(/\/+$/, "");
}

async function trackLink(trackingNumber: string) {
  const base = await siteBase();
  if (!base) return null;
  return `${base}/trackingresult?number=${encodeURIComponent(trackingNumber)}`;
}

function statusPill(status: ShipmentStatus) {
  const tone = STATUS_TONE[status] ?? STATUS_TONE["Order Confirmed"];
  return `<span style="display:inline-block;padding:6px 12px;border-radius:999px;background:${tone.bg};color:${tone.ink};font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;">${escapeHtml(status)}</span>`;
}

function trackingBadge(trackingNumber: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${INK};border-radius:14px;">
    <tr><td align="center" style="padding:20px 18px;">
      <div style="font-family:${FONT};font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:#94a3b8;">Tracking number</div>
      <div style="margin-top:8px;font-family:${FONT};font-size:25px;font-weight:700;letter-spacing:.08em;color:#ffffff;">${escapeHtml(trackingNumber)}</div>
    </td></tr>
  </table>`;
}

function summaryTable(rows: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${LINE};border-radius:12px;overflow:hidden;">
    ${rows
      .map(
        ([label, value], index) => `<tr>
      <td style="padding:11px 16px;font-family:${FONT};font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${MUTED};width:44%;${
        index ? `border-top:1px solid ${SOFT};` : ""
      }">${escapeHtml(label)}</td>
      <td align="right" style="padding:11px 16px;font-family:${FONT};font-size:14px;font-weight:600;color:${INK};${
        index ? `border-top:1px solid ${SOFT};` : ""
      }">${escapeHtml(value)}</td>
    </tr>`,
      )
      .join("")}
  </table>`;
}

function progressBar(status: ShipmentStatus) {
  const step = status === "Custom Hold" ? "On The Way" : status;
  const index = Math.max(0, PROGRESS_STEPS.indexOf(step as ShipmentStatus));
  const percent = Math.round((index / (PROGRESS_STEPS.length - 1)) * 100);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 8px;">
    <tr><td style="padding:0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e2e8f0;border-radius:999px;">
        <tr><td width="${Math.max(percent, 4)}%" style="background:${ACCENT};border-radius:999px;height:8px;font-size:0;line-height:0;">&nbsp;</td><td style="font-size:0;line-height:0;">&nbsp;</td></tr>
      </table>
    </td></tr>
    <tr><td style="padding:8px 0 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        ${PROGRESS_STEPS.map((label, i) => {
          const done = i <= index;
          const align = i === 0 ? "left" : i === PROGRESS_STEPS.length - 1 ? "right" : "center";
          return `<td align="${align}" style="font-family:${FONT};font-size:10px;font-weight:${done ? 700 : 500};letter-spacing:.03em;text-transform:uppercase;color:${
            done ? INK : "#94a3b8"
          };">${escapeHtml(label)}</td>`;
        }).join("")}
      </tr></table>
    </td></tr>
  </table>`;
}

function timeline(shipment: Shipment, limit = 4) {
  const events = shipment.events.slice(0, limit);
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    ${events
      .map(
        (event, index) => `<tr>
      <td valign="top" width="22" style="padding:12px 0 0;">
        <div style="width:10px;height:10px;border-radius:999px;background:${index === 0 ? ACCENT : "#cbd5e1"};"></div>
      </td>
      <td style="padding:12px 0 ${index === events.length - 1 ? 0 : 12}px;${
        index === events.length - 1 ? "" : `border-bottom:1px solid ${SOFT};`
      }">
        <div style="font-family:${FONT};font-size:13px;font-weight:700;color:${INK};">${escapeHtml(
          event.status,
        )} <span style="font-weight:400;color:${MUTED};">· ${escapeHtml(event.location)}</span></div>
        <div style="margin-top:2px;font-family:${FONT};font-size:13px;line-height:1.5;color:#475569;">${escapeHtml(
          event.comment || "—",
        )}</div>
        <div style="margin-top:4px;font-family:${FONT};font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8;">${escapeHtml(
          formatStamp(event.at),
        )}</div>
      </td>
    </tr>`,
      )
      .join("")}
  </table>`;
}

function button(label: string, url: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;">
    <tr><td align="center" bgcolor="${ACCENT}" style="border-radius:10px;">
      <a href="${escapeHtml(url)}" target="_blank" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">${escapeHtml(
        label,
      )}</a>
    </td></tr>
  </table>`;
}

function shell(opts: {
  preheader: string;
  title: string;
  intro: string;
  body: string;
  footnote: string;
}) {
  const year = new Date().getUTCFullYear();
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin:0;padding:0;width:100%;background:#eef2f7;">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#eef2f7;">${escapeHtml(
    opts.preheader,
  )}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef2f7;">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${LINE};border-radius:16px;overflow:hidden;">
      <tr><td style="background:${INK};padding:22px 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="font-family:${FONT};font-size:17px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#ffffff;">Navora <span style="color:#34d399;font-weight:400;">Logistics</span></td>
          <td align="right" style="font-family:${FONT};font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#94a3b8;">Shipment notification</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:4px;background:${ACCENT};font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td style="padding:30px 28px 0;">
        <h1 style="margin:0;font-family:${FONT};font-size:22px;line-height:1.3;font-weight:700;color:${INK};">${escapeHtml(
          opts.title,
        )}</h1>
        <p style="margin:10px 0 0;font-family:${FONT};font-size:14px;line-height:1.65;color:#475569;">${escapeHtml(
          opts.intro,
        )}</p>
      </td></tr>
      <tr><td style="padding:22px 28px 30px;font-family:${FONT};font-size:14px;line-height:1.65;color:#334155;">${opts.body}</td></tr>
      <tr><td style="padding:22px 28px;background:${SOFT};border-top:1px solid ${LINE};">
        <p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.7;color:${MUTED};">${opts.footnote}</p>
        <p style="margin:10px 0 0;font-family:${FONT};font-size:11px;line-height:1.7;color:#94a3b8;">© ${year} Navora Logistics. Smart logistics solutions, delivered worldwide.<br>This is an automated message — please do not reply directly to this email.</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function recipientName(shipment: Shipment) {
  const name = shipment.recipient.name.trim();
  return name && name !== "—" ? name : "there";
}

/* ------------------------------------------------------------------ */
/* Templates                                                           */
/* ------------------------------------------------------------------ */

export async function shipmentCreatedEmail(shipment: Shipment) {
  const link = await trackLink(shipment.trackingNumber);
  const { contactEmail } = await (await import("@/lib/shippy-settings.server")).readSettings();
  const body = `
    <p style="margin:0 0 18px;">Hello ${escapeHtml(recipientName(shipment))},</p>
    <p style="margin:0 0 18px;">Your shipment has been registered with Navora Logistics and is now in our care. Use the tracking number below to follow every step of its journey, from pickup to delivery.</p>
    ${trackingBadge(shipment.trackingNumber)}
    <div style="margin:24px 0 0;">${progressBar(shipment.status)}</div>
    <h2 style="margin:26px 0 12px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${MUTED};">Shipment details</h2>
    ${summaryTable([
      ["Status", shipment.status],
      ["Service", shipment.mode],
      ["Route", `${shipment.origin.label} → ${shipment.destination.label}`],
      ["Expected delivery", formatDate(shipment.expectedAt)],
      ["Pieces / weight", `${shipment.pieces} · ${shipment.weightKg} kg`],
    ])}
    <h2 style="margin:26px 0 12px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${MUTED};">What happens next</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td valign="top" width="24" style="padding:0 0 10px;font-family:${FONT};font-size:13px;font-weight:700;color:${ACCENT};">1.</td><td style="padding:0 0 10px;font-family:${FONT};font-size:13px;line-height:1.6;color:#334155;">We collect your parcel from the sender and scan it into our network.</td></tr>
      <tr><td valign="top" width="24" style="padding:0 0 10px;font-family:${FONT};font-size:13px;font-weight:700;color:${ACCENT};">2.</td><td style="padding:0 0 10px;font-family:${FONT};font-size:13px;line-height:1.6;color:#334155;">You receive an email at every checkpoint until the parcel is delivered.</td></tr>
      <tr><td valign="top" width="24" style="font-family:${FONT};font-size:13px;font-weight:700;color:${ACCENT};">3.</td><td style="font-family:${FONT};font-size:13px;line-height:1.6;color:#334155;">A signature is captured on delivery, and your tracking page is updated instantly.</td></tr>
    </table>
    ${
      link
        ? button("Track your shipment", link)
        : `<p style="margin:22px 0 0;padding:14px 16px;background:${SOFT};border:1px solid ${LINE};border-radius:10px;font-size:13px;line-height:1.6;color:#475569;">Enter tracking number <strong style="color:${INK};">${escapeHtml(
            shipment.trackingNumber,
          )}</strong> on our tracking page to follow this shipment in real time.</p>`
    }
  `;

  return {
    subject: `Your Navora Logistics shipment ${shipment.trackingNumber} is confirmed`,
    html: shell({
      preheader: `Shipment ${shipment.trackingNumber} registered — ${shipment.origin.label} to ${shipment.destination.label}.`,
      title: "Your shipment is on its way",
      intro: `We've received your shipment and will keep you posted until it reaches ${shipment.destination.label}.`,
      body,
      footnote: contactEmail
        ? `Questions about this shipment? Contact our support team at ${escapeHtml(
            contactEmail,
          )} and quote tracking number ${escapeHtml(shipment.trackingNumber)}.`
        : `Questions about this shipment? Quote tracking number ${escapeHtml(
            shipment.trackingNumber,
          )} when you contact our support team.`,
    }),
  };
}

export async function updateEmail(shipment: Shipment, event: TrackingEvent) {
  const link = await trackLink(shipment.trackingNumber);
  const body = `
    <p style="margin:0 0 18px;">Hello ${escapeHtml(recipientName(shipment))},</p>
    <p style="margin:0 0 18px;">There's a new update on your shipment. Here is the latest position of parcel <strong style="color:${INK};">${escapeHtml(
      shipment.trackingNumber,
    )}</strong>.</p>
    <div style="margin:0 0 18px;">${statusPill(event.status)}</div>
    <div style="margin:0 0 20px;">${progressBar(shipment.status)}</div>
    ${summaryTable([
      ["Current location", event.location || shipment.current.label],
      ["Status", event.status],
      ["Note", event.comment || "—"],
      ["Updated", formatStamp(event.at)],
      ["Expected delivery", formatDate(shipment.expectedAt)],
    ])}
    <h2 style="margin:26px 0 8px;font-family:${FONT};font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${MUTED};">Journey so far</h2>
    ${timeline(shipment)}
    ${
      link
        ? button("View live tracking", link)
        : `<p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#475569;">Track this shipment any time with tracking number <strong style="color:${INK};">${escapeHtml(
            shipment.trackingNumber,
          )}</strong>.</p>`
    }
  `;

  return {
    subject: `${shipment.trackingNumber} — ${event.status} | Navora Logistics`,
    html: shell({
      preheader: `${shipment.trackingNumber} is now ${event.status}${event.location ? ` in ${event.location}` : ""}.`,
      title: `Shipment update: ${event.status}`,
      intro: `${shipment.origin.label} → ${shipment.destination.label}`,
      body,
      footnote: `You're receiving this because you subscribed to updates for ${escapeHtml(
        shipment.trackingNumber,
      )}.`,
    }),
  };
}

export async function confirmationEmail(shipment: Shipment) {
  const link = await trackLink(shipment.trackingNumber);
  const body = `
    <p style="margin:0 0 18px;">You are now subscribed to email updates for <strong style="color:${INK};">${escapeHtml(
      shipment.trackingNumber,
    )}</strong>. We'll let you know as soon as the status changes.</p>
    ${trackingBadge(shipment.trackingNumber)}
    <div style="margin:22px 0 0;">${summaryTable([
      ["Current status", shipment.status],
      ["Origin", shipment.origin.label],
      ["Destination", shipment.destination.label],
      ["Expected delivery", formatDate(shipment.expectedAt)],
    ])}</div>
    ${
      link
        ? button("Track this shipment", link)
        : `<p style="margin:22px 0 0;font-size:13px;line-height:1.6;color:#475569;">Use tracking number <strong style="color:${INK};">${escapeHtml(
            shipment.trackingNumber,
          )}</strong> on our tracking page to see live progress.</p>`
    }
  `;

  return {
    subject: `Tracking updates enabled for ${shipment.trackingNumber}`,
    html: shell({
      preheader: `You'll receive an email for every update on ${shipment.trackingNumber}.`,
      title: "You're subscribed to updates",
      intro: `Every movement of shipment ${shipment.trackingNumber} will be emailed to you.`,
      body,
      footnote: `You subscribed with this email address on the Navora Logistics tracking page.`,
    }),
  };
}
