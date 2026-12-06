import type { Shipment, TrackingEvent } from "@/data/shipments";

export type MailResult = { status: "sent" | "queued" | "failed"; error?: string };

export type Mail = { subject: string; html: string; text: string };

const FALLBACK_FROM = "Navora Logistics <onboarding@resend.dev>";
const BRAND = "#1d4ed8";
const INK = "#0f172a";
const MUTED = "#64748b";
const LINE = "#e2e8f0";

/** Shipment and settings values are user data: never inject them raw. */
function esc(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stamp(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toUTCString().replace("GMT", "UTC");
}

const money = (value: number) => (value > 0 ? `$${value.toFixed(2)}` : "Not quoted yet");

/**
 * Delivers a message through the SMTP server the admin saved in the console.
 * Without a saved server the message is kept as "queued", so the notification
 * log still shows exactly what would have been sent.
 */
export async function deliverMail(opts: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<MailResult> {
  const { adminCredentials, smtpConfig } = await import("@/lib/shippy-settings.server");
  const config = await smtpConfig();
  if (!config.configured) return { status: "queued" };

  try {
    const { emailFrom } = await adminCredentials();
    const nodemailer = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.user ? { user: config.user, pass: config.password } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    await transport.sendMail({
      from: emailFrom || FALLBACK_FROM,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    });
    return { status: "sent" };
  } catch (error) {
    return { status: "failed", error: (error as Error).message.slice(0, 200) };
  }
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

type LayoutInput = {
  siteName: string;
  title: string;
  kicker: string;
  intro: string;
  shipment: Shipment;
  phones: { label: string; number: string }[];
  contactEmail: string;
};

const row = (label: string, value: string) =>
  `<tr>
     <td style="padding:9px 0;border-bottom:1px solid ${LINE};font-size:13px;color:${MUTED};width:44%">${esc(
       label,
     )}</td>
     <td style="padding:9px 0;border-bottom:1px solid ${LINE};font-size:13px;font-weight:600;color:${INK}">${value}</td>
   </tr>`;

function pill(status: string) {
  return `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:#eff6ff;color:${BRAND};font-size:12px;font-weight:700;letter-spacing:.02em">${esc(
    status,
  )}</span>`;
}

function timeline(shipment: Shipment) {
  const events = shipment.events.slice(0, 4);
  if (!events.length) return "";
  return `
    <tr><td style="padding:22px 28px 0">
      <p style="margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${MUTED}">Tracking history</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${events
          .map(
            (event, index) => `<tr>
              <td style="width:16px;vertical-align:top;padding-top:5px">
                <div style="width:9px;height:9px;border-radius:999px;background:${
                  index === 0 ? BRAND : "#cbd5e1"
                }"></div>
              </td>
              <td style="padding:0 0 12px 10px">
                <p style="margin:0;font-size:13px;font-weight:600;color:${INK}">${esc(event.status)}${
                  event.location ? ` · ${esc(event.location)}` : ""
                }</p>
                <p style="margin:2px 0 0;font-size:12px;color:${MUTED}">${esc(stamp(event.at))}${
                  event.comment ? ` — ${esc(event.comment)}` : ""
                }</p>
              </td>
            </tr>`,
          )
          .join("")}
      </table>
    </td></tr>`;
}

function render(input: LayoutInput) {
  const { shipment } = input;
  const phones = input.phones.filter((phone) => phone.number);
  const contact = phones
    .map(
      (phone) =>
        `<a href="tel:${esc(phone.number.replace(/[^\d+]/g, ""))}" style="color:${BRAND};text-decoration:none;font-weight:600">${esc(
          phone.number,
        )}</a>${phone.label ? ` <span style="color:${MUTED};font-size:12px">(${esc(phone.label)})</span>` : ""}`,
    )
    .join("<br/>");

  return `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${esc(input.title)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:${INK}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(input.intro)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:28px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid ${LINE};border-radius:14px;overflow:hidden">
        <tr><td style="background:${INK};padding:20px 28px">
          <p style="margin:0;font-size:17px;font-weight:700;color:#ffffff;letter-spacing:.2px">${esc(
            input.siteName,
          )}</p>
          <p style="margin:3px 0 0;font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#93c5fd">${esc(
            input.kicker,
          )}</p>
        </td></tr>

        <tr><td style="padding:26px 28px 0">
          <h1 style="margin:0 0 10px;font-size:22px;line-height:1.3;color:${INK}">${esc(input.title)}</h1>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#334155">${esc(input.intro)}</p>
        </td></tr>

        <tr><td style="padding:18px 28px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid ${LINE};border-radius:12px">
            <tr><td style="padding:16px 18px 6px">
              <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${MUTED}">Tracking number</p>
              <p style="margin:0 0 12px;font-size:22px;font-weight:700;letter-spacing:.06em;color:${INK}">${esc(
                shipment.trackingNumber,
              )}</p>
              ${pill(shipment.status)}
            </td></tr>
            <tr><td style="padding:12px 18px 16px">
              <p style="margin:0;font-size:13px;color:${MUTED}">${esc(shipment.origin.label)}</p>
              <p style="margin:4px 0;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:${BRAND}">to</p>
              <p style="margin:0;font-size:13px;font-weight:600;color:${INK}">${esc(
                shipment.destination.label,
              )}</p>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:22px 28px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row("Service", esc(shipment.mode))}
            ${row("Weight / pieces", `${esc(shipment.weightKg)} kg · ${esc(shipment.pieces)} pcs`)}
            ${row("Dimensions", esc(shipment.dimensions || "—"))}
            ${row("Expected delivery", esc(stamp(shipment.expectedAt)))}
            ${row("Shipping fee", esc(money(shipment.feeAmount)))}
            ${row("Sender", esc(shipment.sender.name || "—"))}
            ${row("Recipient", esc(shipment.recipient.name || "—"))}
          </table>
        </td></tr>
        ${timeline(shipment)}
        <tr><td style="padding:22px 28px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid ${LINE};border-radius:12px">
            <tr><td style="padding:16px 18px">
              <p style="margin:0 0 6px;font-size:13px;font-weight:700;color:${INK}">Questions about this shipment?</p>
              <p style="margin:0;font-size:13px;line-height:1.7;color:#334155">
                ${contact || "Reply to this email and our team will help."}
              </p>
              <p style="margin:6px 0 0;font-size:13px;color:#334155">
                <a href="mailto:${esc(input.contactEmail)}" style="color:${BRAND};text-decoration:none;font-weight:600">${esc(
                  input.contactEmail,
                )}</a>
              </p>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 28px 28px">
          <p style="margin:0;font-size:12px;line-height:1.6;color:${MUTED}">
            ${esc(input.siteName)} — smart logistics solutions across the world.<br/>
            This is an automated message about your shipment ${esc(shipment.trackingNumber)}.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

type Content = { subject: string; title: string; kicker: string; intro: string; extra?: string[] };

async function build(shipment: Shipment, content: Content): Promise<Mail> {
  const { readSettings } = await import("@/lib/shippy-settings.server");
  const settings = await readSettings();
  const phones = settings.supportPhones.map((phone) => ({
    label: phone.label,
    number: phone.number,
  }));
  return {
    subject: content.subject,
    html: render({
      siteName: settings.siteName,
      title: content.title,
      kicker: content.kicker,
      intro: content.intro,
      shipment,
      phones,
      contactEmail: settings.contactEmail,
    }),
    text: [
      `${settings.siteName} — ${content.title}`,
      `Tracking number: ${shipment.trackingNumber}`,
      `Status: ${shipment.status}`,
      ...(content.extra ?? []),
      `From: ${shipment.origin.label}`,
      `To: ${shipment.destination.label}`,
      `Expected delivery: ${stamp(shipment.expectedAt)}`,
      `Service: ${shipment.mode} · ${shipment.weightKg} kg · ${shipment.pieces} pcs`,
      `Shipping fee: ${money(shipment.feeAmount)}`,
      phones.length ? `Call or SMS: ${phones.map((phone) => phone.number).join(", ")}` : "",
      `Questions: ${settings.contactEmail}`,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

/** Sent the moment the operations team registers a shipment. */
export function createdEmail(shipment: Shipment) {
  return build(shipment, {
    subject: `Shipment ${shipment.trackingNumber} registered — ${shipment.status}`,
    kicker: "Shipment registered",
    title: "Your shipment is on its way",
    intro: `A shipment addressed to ${
      shipment.recipient.name || "you"
    } has been registered. Use tracking number ${shipment.trackingNumber} to follow its progress.`,
  });
}

/** Sent on every tracking update, with the new status and the history. */
export function updateEmail(shipment: Shipment, event: TrackingEvent) {
  return build(shipment, {
    subject: `Shipment ${shipment.trackingNumber}: ${event.status}`,
    title: `Shipment update — ${event.status}`,
    kicker: "Tracking update",
    intro: `Your shipment ${shipment.trackingNumber} has a new update: ${event.status}${
      event.location ? ` in ${event.location}` : ""
    }.`,
    extra: [`Update: ${event.status}${event.location ? ` · ${event.location}` : ""}`],
  });
}

/** Sent when a customer subscribes to updates on the tracking page. */
export function confirmationEmail(shipment: Shipment) {
  return build(shipment, {
    subject: `Tracking updates enabled for ${shipment.trackingNumber}`,
    title: "You're subscribed to tracking updates",
    kicker: "Email updates",
    intro: `You will now receive an email every time ${shipment.trackingNumber} changes status.`,
  });
}

/** Sent from the admin console to check the saved SMTP settings. */
export function testEmail() {
  const now = new Date().toISOString();
  const sample: Shipment = {
    trackingNumber: "NAV-TEST-0001",
    status: "Order Confirmed",
    mode: "Air Freight",
    weightKg: 12,
    pieces: 1,
    dimensions: "60 × 40 × 40 cm",
    shippedAt: now,
    pickupAt: now,
    expectedAt: now,
    updatedAt: now,
    origin: {
      label: "Douala, Cameroon",
      city: "Douala",
      country: "Cameroon",
      lat: 4.05,
      lng: 9.7,
    },
    current: {
      label: "Douala, Cameroon",
      city: "Douala",
      country: "Cameroon",
      lat: 4.05,
      lng: 9.7,
    },
    destination: {
      label: "Lagos, Nigeria",
      city: "Lagos",
      country: "Nigeria",
      lat: 6.52,
      lng: 3.37,
    },
    sender: { name: "Test sender", address: "", phone: "" },
    recipient: { name: "Test recipient", address: "", phone: "", email: "" },
    dutyFee: 0,
    dutyPaid: false,
    feeAmount: 0,
    feeNote: "",
    events: [
      {
        id: "test",
        status: "Order Confirmed",
        location: "Douala, Cameroon",
        comment: "This is a test message from the admin console.",
        at: now,
      },
    ],
  };
  return build(sample, {
    subject: "SMTP test — your email settings work",
    title: "SMTP test message",
    kicker: "Email settings",
    intro:
      "This test confirms the SMTP server saved in the admin console can deliver your tracking emails.",
  });
}
