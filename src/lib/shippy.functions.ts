import { timingSafeEqual } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { SHIPMENT_STATUSES, SHIPPY_HUBS, type ShipmentStatus } from "@/data/shipments";

const trackingNumber = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toUpperCase()
    .slice(0, 40);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Blank means "leave the current fee alone"; anything else must be a number. */
function parseFee(value: unknown) {
  if (value === undefined || value === null || String(value).trim() === "") return undefined;
  const amount = Number(value);
  if (!Number.isFinite(amount)) throw new Error("Enter a valid fee amount.");
  return Math.max(0, Math.round(amount * 100) / 100);
}

async function assertOpsToken(token: unknown) {
  const { opsToken } = await import("@/lib/shippy-settings.server");
  const provided = String(token ?? "");
  const expected = await opsToken();
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("Unauthorized");
  }
}

export const getShipment = createServerFn({ method: "POST" })
  .inputValidator((data: { number: string }) => ({ number: trackingNumber(data.number) }))
  .handler(async ({ data }) => {
    const { findShipment } = await import("@/lib/shipments.server");
    return findShipment(data.number);
  });

export const subscribeToUpdates = createServerFn({ method: "POST" })
  .inputValidator((data: { number: string; email: string }) => {
    const email = String(data.email ?? "")
      .trim()
      .toLowerCase();
    if (!EMAIL_RE.test(email)) throw new Error("Enter a valid email address.");
    return { number: trackingNumber(data.number), email: email.slice(0, 120) };
  })
  .handler(async ({ data }) => {
    const { addSubscriber } = await import("@/lib/shipments.server");
    return addSubscriber(data.number, data.email);
  });

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { name: string; email: string; phone: string; subject: string; message: string }) => {
      const email = String(data.email ?? "")
        .trim()
        .toLowerCase();
      if (!EMAIL_RE.test(email)) throw new Error("Enter a valid email address.");
      const name = String(data.name ?? "")
        .trim()
        .slice(0, 80);
      const message = String(data.message ?? "")
        .trim()
        .slice(0, 2000);
      if (!name || message.length < 5) throw new Error("Please add your name and a short message.");
      return {
        name,
        email,
        phone: String(data.phone ?? "")
          .trim()
          .slice(0, 40),
        subject: String(data.subject ?? "")
          .trim()
          .slice(0, 120),
        message,
      };
    },
  )
  .handler(async ({ data }) => {
    const { deliverMail } = await import("@/lib/shippy-mail.server");
    const { adminCredentials } = await import("@/lib/shippy-settings.server");
    const { contactEmail } = await adminCredentials();
    const result = await deliverMail({
      to: contactEmail,
      subject: `Website enquiry: ${data.subject || "General enquiry"}`,
      html: `<p><strong>${escapeHtml(data.name)}</strong> (${escapeHtml(data.email)}${
        data.phone ? `, ${escapeHtml(data.phone)}` : ""
      }) wrote:</p><p>${escapeHtml(data.message)}</p>`,
    });
    return { ok: true as const, status: result.status };
  });

export const opsLogin = createServerFn({ method: "POST" })
  .inputValidator((data: { email: string; password: string }) => ({
    email: String(data.email ?? "")
      .trim()
      .toLowerCase()
      .slice(0, 120),
    password: String(data.password ?? "").slice(0, 120),
  }))
  .handler(async ({ data }) => {
    const { adminCredentials, hashPassword, opsToken } =
      await import("@/lib/shippy-settings.server");
    const creds = await adminCredentials();
    if (data.email !== creds.email || hashPassword(data.password) !== creds.passwordHash) {
      return { ok: false as const, message: "Incorrect email or password." };
    }
    return { ok: true as const, token: await opsToken() };
  });

export const opsOverview = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string }) => ({ token: String(data.token ?? "") }))
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const { adminOverview } = await import("@/lib/shipments.server");
    return adminOverview();
  });

export const opsAddUpdate = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      token: string;
      number: string;
      status: string;
      location: string;
      comment: string;
      feeAmount?: string | number | null;
      feeNote?: string;
    }) => {
      if (!SHIPMENT_STATUSES.includes(data.status as ShipmentStatus)) {
        throw new Error("Choose a valid status.");
      }
      return {
        token: String(data.token ?? ""),
        number: trackingNumber(data.number),
        status: data.status as ShipmentStatus,
        location: String(data.location ?? "")
          .trim()
          .slice(0, 120),
        comment: String(data.comment ?? "")
          .trim()
          .slice(0, 300),
        feeAmount: parseFee(data.feeAmount),
        feeNote: String(data.feeNote ?? "")
          .trim()
          .slice(0, 120),
      };
    },
  )
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const { addTrackingUpdate } = await import("@/lib/shipments.server");
    return addTrackingUpdate({
      trackingNumber: data.number,
      status: data.status,
      location: data.location,
      comment: data.comment,
      feeAmount: data.feeAmount,
      feeNote: data.feeNote,
    });
  });

const hubByLabel = new Map(SHIPPY_HUBS.map((hub) => [hub.label, hub]));

const text = (value: unknown, max: number) =>
  String(value ?? "")
    .trim()
    .slice(0, max);

export const opsCreateShipment = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      token: string;
      number: string;
      status: string;
      mode: string;
      originLabel: string;
      destinationLabel: string;
      weightKg: number;
      pieces: number;
      dimensions: string;
      expectedAt: string;
      senderName: string;
      senderPhone: string;
      recipientName: string;
      recipientPhone: string;
      recipientEmail: string;
      comment: string;
      feeAmount?: string | number | null;
      feeNote?: string;
    }) => {
      const originLabel = text(data.originLabel, 80);
      const destinationLabel = text(data.destinationLabel, 80);
      if (originLabel.length < 2 || destinationLabel.length < 2) {
        throw new Error("Enter the origin and destination locations.");
      }
      const number = trackingNumber(data.number);
      if (number && number.length < 4) {
        throw new Error("Tracking numbers need at least 4 characters.");
      }
      if (!SHIPMENT_STATUSES.includes(data.status as ShipmentStatus)) {
        throw new Error("Choose a valid status.");
      }
      const email = text(data.recipientEmail, 120).toLowerCase();
      if (email && !EMAIL_RE.test(email)) throw new Error("Enter a valid recipient email.");
      const expected = text(data.expectedAt, 40);
      return {
        token: text(data.token, 200),
        trackingNumber: number,
        status: data.status as ShipmentStatus,
        mode: text(data.mode, 40) || "Air Freight",
        originLabel,
        destinationLabel,
        weightKg: Number.isFinite(Number(data.weightKg)) ? Math.max(0, Number(data.weightKg)) : 0,
        pieces: Number.isFinite(Number(data.pieces)) ? Math.max(1, Number(data.pieces)) : 1,
        dimensions: text(data.dimensions, 60),
        expectedAt: expected ? new Date(expected).toISOString() : new Date().toISOString(),
        senderName: text(data.senderName, 80),
        senderPhone: text(data.senderPhone, 40),
        recipientName: text(data.recipientName, 80),
        recipientPhone: text(data.recipientPhone, 40),
        recipientEmail: email,
        comment: text(data.comment, 300),
        feeAmount: parseFee(data.feeAmount) ?? 0,
        feeNote: text(data.feeNote, 120),
      };
    },
  )
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    // The admin console has no built-in hub list: staff type any origin and
    // destination worldwide and we resolve them to map coordinates.
    const { geocodePlace } = await import("@/lib/geocode.server");
    const origin = hubByLabel.get(data.originLabel) ?? (await geocodePlace(data.originLabel));
    if (!origin) {
      throw new Error(`Could not find "${data.originLabel}" on the map. Try "City, Country".`);
    }
    const destination =
      hubByLabel.get(data.destinationLabel) ?? (await geocodePlace(data.destinationLabel));
    if (!destination) {
      throw new Error(`Could not find "${data.destinationLabel}" on the map. Try "City, Country".`);
    }
    const { createShipment, generateTrackingNumber } = await import("@/lib/shipments.server");
    const { readSettings } = await import("@/lib/shippy-settings.server");
    const settings = await readSettings();
    const trackingNumberValue =
      data.trackingNumber ||
      (await generateTrackingNumber(settings.trackingPrefix, settings.trackingMaxLength));
    const {
      token: _token,
      originLabel: _originLabel,
      destinationLabel: _destinationLabel,
      ...input
    } = data;
    return createShipment({ ...input, trackingNumber: trackingNumberValue, origin, destination });
  });

export const opsSettings = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string }) => ({ token: text(data.token, 200) }))
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const { publicSettings } = await import("@/lib/shippy-settings.server");
    return publicSettings();
  });

export const opsSaveSettings = createServerFn({ method: "POST" })
  .inputValidator(
    (data: {
      token: string;
      siteName: string;
      trackingPrefix: string;
      trackingMaxLength: number | string;
      adminEmail: string;
      emailFrom: string;
      contactEmail: string;
      tawkEnabled: boolean;
      tawkPropertyId: string;
      tawkWidgetId: string;
      supportPhones: { id?: string; label?: string; number?: string }[];
      smtpHost: string;
      smtpPort: number | string;
      smtpSecure: boolean;
      smtpUser: string;
      smtpPassword: string;
      newPassword: string;
    }) => {
      const siteName = text(data.siteName, 60);
      if (siteName.length < 2) throw new Error("Enter the website name.");
      const adminEmail = text(data.adminEmail, 120).toLowerCase();
      if (!EMAIL_RE.test(adminEmail)) throw new Error("Enter a valid admin email address.");
      const contactEmail = text(data.contactEmail, 120).toLowerCase();
      if (contactEmail && !EMAIL_RE.test(contactEmail)) {
        throw new Error("Enter a valid contact email address.");
      }
      const newPassword = String(data.newPassword ?? "");
      if (newPassword && newPassword.length < 6) {
        throw new Error("The new password must be at least 6 characters.");
      }
      return {
        token: text(data.token, 200),
        siteName,
        trackingPrefix: text(data.trackingPrefix, 8),
        trackingMaxLength: data.trackingMaxLength,
        adminEmail,
        emailFrom: text(data.emailFrom, 160),
        contactEmail,
        tawkEnabled: data.tawkEnabled === true,
        tawkPropertyId: text(data.tawkPropertyId, 60),
        tawkWidgetId: text(data.tawkWidgetId, 60),
        supportPhones: Array.isArray(data.supportPhones) ? data.supportPhones : [],
        smtpHost: text(data.smtpHost, 120),
        smtpPort: Math.min(65535, Math.max(1, Math.round(Number(data.smtpPort) || 587))),
        smtpSecure: data.smtpSecure === true,
        smtpUser: text(data.smtpUser, 120),
        smtpPassword: String(data.smtpPassword ?? "").slice(0, 200),
        newPassword,
      };
    },
  )
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const {
      hashPassword,
      normaliseSupportPhones,
      normaliseTrackingLength,
      normaliseTrackingPrefix,
      opsToken,
      saveSettings,
    } = await import("@/lib/shippy-settings.server");
    const trackingPrefix = normaliseTrackingPrefix(data.trackingPrefix);
    const saved = await saveSettings({
      siteName: data.siteName,
      trackingPrefix,
      trackingMaxLength: normaliseTrackingLength(data.trackingMaxLength, trackingPrefix),
      adminEmail: data.adminEmail,
      emailFrom: data.emailFrom,
      contactEmail: data.contactEmail,
      tawkEnabled: data.tawkEnabled,
      tawkPropertyId: data.tawkPropertyId,
      tawkWidgetId: data.tawkWidgetId,
      supportPhones: normaliseSupportPhones(data.supportPhones),
      smtpHost: data.smtpHost,
      smtpPort: data.smtpPort,
      smtpSecure: data.smtpSecure,
      smtpUser: data.smtpUser,
      ...(data.smtpPassword ? { smtpPassword: data.smtpPassword } : {}),
      ...(data.newPassword ? { adminPasswordHash: hashPassword(data.newPassword) } : {}),
    });
    return {
      ok: true as const,
      token: await opsToken(),
      siteName: saved.siteName,
      trackingPrefix: saved.trackingPrefix,
      trackingMaxLength: saved.trackingMaxLength,
      supportPhones: saved.supportPhones,
      smtpPasswordSet: Boolean(saved.smtpPassword),
    };
  });

/** Sends a test email through the SMTP server saved in the console. */
export const opsSendTestEmail = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string; to: string }) => {
    const to = text(data.to, 120).toLowerCase();
    if (!EMAIL_RE.test(to)) throw new Error("Enter a valid email address for the test.");
    return { token: text(data.token, 200), to };
  })
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const { deliverMail, testEmail } = await import("@/lib/shippy-mail.server");
    const mail = await testEmail();
    const result = await deliverMail({
      to: data.to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    return { ok: result.status === "sent", status: result.status, error: result.error };
  });

/** Next unused tracking number, built from the admin's prefix and length. */
export const opsNextTrackingNumber = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string }) => ({ token: text(data.token, 200) }))
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const { readSettings } = await import("@/lib/shippy-settings.server");
    const { generateTrackingNumber } = await import("@/lib/shipments.server");
    const settings = await readSettings();
    return {
      number: await generateTrackingNumber(settings.trackingPrefix, settings.trackingMaxLength),
    };
  });

/** Public brand + contact details, so the site follows the admin's settings. */
export const getSiteInfo = createServerFn({ method: "POST" }).handler(async () => {
  const { readSettings } = await import("@/lib/shippy-settings.server");
  const settings = await readSettings();
  return {
    siteName: settings.siteName,
    contactEmail: settings.contactEmail,
    supportPhones: settings.supportPhones,
  };
});

/** Public list of ways to pay, shown on the tracking page invoice. */
export const getPaymentMethods = createServerFn({ method: "POST" }).handler(async () => {
  const { readSettings } = await import("@/lib/shippy-settings.server");
  const settings = await readSettings();
  return { methods: settings.paymentMethods.filter((method) => method.enabled) };
});

export const opsSavePayments = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string; methods: unknown[] }) => ({
    token: text(data.token, 200),
    methods: Array.isArray(data.methods) ? data.methods : [],
  }))
  .handler(async ({ data }) => {
    await assertOpsToken(data.token);
    const { normalisePaymentMethods, saveSettings } = await import("@/lib/shippy-settings.server");
    const methods = normalisePaymentMethods(data.methods);
    const saved = await saveSettings({ paymentMethods: methods });
    return { ok: true as const, methods: saved.paymentMethods };
  });

export const getChatWidget = createServerFn({ method: "POST" }).handler(async () => {
  const { readSettings } = await import("@/lib/shippy-settings.server");
  const settings = await readSettings();
  return {
    enabled: settings.tawkEnabled !== false,
    propertyId: settings.tawkPropertyId.trim(),
    widgetId: settings.tawkWidgetId.trim() || "default",
  };
});
