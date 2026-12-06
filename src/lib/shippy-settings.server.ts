import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { readJson, storageReady, writeJson } from "@/lib/shippy-storage.server";

/**
 * Editable operations settings for the Navora Logistics site.
 *
 * Values live in .data/settings.json so the admin console can change them
 * without a redeploy. Environment variables (when provided) always win, so a
 * real secret can replace these defaults at any time.
 */
/** A way for a customer to pay the shipping fee shown on the tracking page. */
export type PaymentMethod = {
  id: string;
  name: string;
  details: string;
  enabled: boolean;
};

/** A public support line customers can call or text. */
export type SupportPhone = {
  id: string;
  label: string;
  number: string;
};

export type ShippySettings = {
  siteName: string;
  trackingPrefix: string;
  trackingMaxLength: number;
  adminEmail: string;
  adminPasswordHash: string;
  emailFrom: string;
  contactEmail: string;
  /** SMTP server the console sends tracking emails through. */
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPassword: string;
  tawkEnabled: boolean;
  tawkPropertyId: string;
  tawkWidgetId: string;
  paymentMethods: PaymentMethod[];
  supportPhones: SupportPhone[];
};

/** Console payload: the SMTP password never leaves the server. */
export type PublicOpsSettings = Omit<ShippySettings, "adminPasswordHash" | "smtpPassword"> & {
  smtpPasswordSet: boolean;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "settings.json");
/** Object name inside the durable Supabase storage bucket (production). */
const SETTINGS_FILE = "settings.json";

export const DEFAULT_SITE_NAME = "Navora Logistics";
export const DEFAULT_ADMIN_EMAIL = "navoralogisticsltd@gmail.com";
export const DEFAULT_ADMIN_PASSWORD = "Navora-Ops#7Kq9";
/** Placeholder line the admin replaces with the real support number. */
export const DEFAULT_SUPPORT_PHONE = "+1 (619) 555-0142";
export const SUPPORT_PHONES_MAX = 6;

export function hashPassword(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export const TRACKING_PREFIX_MAX = 8;
export const TRACKING_LENGTH_MIN = 8;
export const TRACKING_LENGTH_MAX = 20;
export const DEFAULT_TRACKING_PREFIX = "NAV-";
export const DEFAULT_TRACKING_LENGTH = 12;

/** Prefix is uppercase letters, digits and dashes; falls back to the default. */
export function normaliseTrackingPrefix(value: unknown) {
  const prefix = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .slice(0, TRACKING_PREFIX_MAX);
  return prefix || DEFAULT_TRACKING_PREFIX;
}

/** Total tracking-number length, never shorter than the prefix plus 3 characters. */
export function normaliseTrackingLength(value: unknown, prefix: string) {
  const min = Math.min(TRACKING_LENGTH_MAX, prefix.length + 3);
  const length = Math.round(Number(value));
  if (!Number.isFinite(length)) return Math.max(min, DEFAULT_TRACKING_LENGTH);
  return Math.min(TRACKING_LENGTH_MAX, Math.max(min, length));
}

function defaults(): ShippySettings {
  return {
    siteName: DEFAULT_SITE_NAME,
    trackingPrefix: DEFAULT_TRACKING_PREFIX,
    trackingMaxLength: DEFAULT_TRACKING_LENGTH,
    adminEmail: DEFAULT_ADMIN_EMAIL,
    adminPasswordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
    emailFrom: "Navora Logistics <onboarding@resend.dev>",
    contactEmail: DEFAULT_ADMIN_EMAIL,
    smtpHost: "",
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: "",
    smtpPassword: "",
    tawkEnabled: true,
    tawkPropertyId: "",
    tawkWidgetId: "",
    paymentMethods: [
      { id: "bank-transfer", name: "Bank transfer", details: "", enabled: true },
      { id: "mobile-money", name: "Mobile money", details: "", enabled: true },
      { id: "cash-on-delivery", name: "Cash on delivery", details: "", enabled: true },
    ],
    supportPhones: [{ id: "main", label: "Support line", number: DEFAULT_SUPPORT_PHONE }],
  };
}

/** Keeps payment methods within sane bounds before they are stored. */
export function normalisePaymentMethods(input: unknown): PaymentMethod[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, 12)
    .map((raw, index) => {
      const item = (raw ?? {}) as Partial<PaymentMethod>;
      return {
        id:
          String(item.id ?? "")
            .trim()
            .slice(0, 40) || `method-${index + 1}`,
        name: String(item.name ?? "")
          .trim()
          .slice(0, 40),
        details: String(item.details ?? "")
          .trim()
          .slice(0, 300),
        enabled: item.enabled !== false,
      };
    })
    .filter((method) => method.name.length > 0);
}

/** Keeps support lines within sane bounds before they are stored. */
export function normaliseSupportPhones(input: unknown): SupportPhone[] {
  if (!Array.isArray(input)) return [];
  return input
    .slice(0, SUPPORT_PHONES_MAX)
    .map((raw, index) => {
      const item = (raw ?? {}) as Partial<SupportPhone>;
      return {
        id:
          String(item.id ?? "")
            .trim()
            .slice(0, 40) || `phone-${index + 1}`,
        label: String(item.label ?? "")
          .trim()
          .slice(0, 40),
        number: String(item.number ?? "")
          .trim()
          .slice(0, 40),
      };
    })
    .filter((phone) => phone.number.length > 0);
}

/**
 * Older builds hard-coded these inboxes; the site must show the admin email
 * instead, never a stale developer address.
 */
const LEGACY_EMAILS = new Set(["support@developerplug.com", "sollmaxglobal@gmail.com"]);

/** The contact inbox follows the website admin email unless one is set explicitly. */
function withContactEmail(settings: ShippySettings): ShippySettings {
  const contact = String(settings.contactEmail ?? "")
    .trim()
    .toLowerCase();
  if (contact && !LEGACY_EMAILS.has(contact)) return settings;
  const admin = String(settings.adminEmail ?? "")
    .trim()
    .toLowerCase();
  const next = admin && !LEGACY_EMAILS.has(admin) ? admin : DEFAULT_ADMIN_EMAIL;
  return { ...settings, contactEmail: next };
}

/**
 * Last copy this process read or wrote. Only used when the settings file cannot
 * be read at all (e.g. a read-only serverless filesystem).
 */
let memory: ShippySettings | null = null;

async function persist(store: ShippySettings) {
  memory = store;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    // Write then rename so a reader never sees a half-written file.
    const tmp = `${FILE}.${process.pid}.${Date.now()}.${Math.random()
      .toString(36)
      .slice(2, 10)}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
    await fs.rename(tmp, FILE);
  } catch (error) {
    // Serverless hosts (e.g. Vercel) ship a read-only filesystem. Keep the
    // values in memory for this instance instead of failing the request.
    console.warn("[shippy-settings] could not persist settings:", error);
  }
}

/** Reads the saved settings from disk, merged over the defaults. */
async function readFromDisk(): Promise<ShippySettings | null> {
  try {
    const raw = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<ShippySettings>;
    return withContactEmail({ ...defaults(), ...raw });
  } catch {
    return null;
  }
}

/**
 * Always re-reads the file: the console is served by more than one
 * process/instance, so a cached copy made saved settings appear to revert to
 * their old values.
 */
export async function readSettings(): Promise<ShippySettings> {
  // Production uses the durable Supabase store; local development falls back
  // to .data/settings.json.
  if (await storageReady()) {
    try {
      const raw = await readJson<Partial<ShippySettings>>(SETTINGS_FILE);
      const settings = withContactEmail({ ...defaults(), ...(raw ?? {}) });
      memory = settings;
      return settings;
    } catch (error) {
      console.warn("[shippy-settings] could not read durable settings:", error);
    }
  }

  const fromDisk = await readFromDisk();
  if (fromDisk) {
    memory = fromDisk;
    return fromDisk;
  }
  if (memory) return memory;
  const base = defaults();
  await persist(base);
  return base;
}

export async function saveSettings(patch: Partial<ShippySettings>): Promise<ShippySettings> {
  if (await storageReady()) {
    // Merge into the newest saved values, never into this instance's stale copy.
    const raw = await readJson<Partial<ShippySettings>>(SETTINGS_FILE);
    const current = withContactEmail({ ...defaults(), ...(raw ?? {}) });
    const next = withContactEmail({ ...current, ...patch });
    await writeJson(SETTINGS_FILE, next);
    memory = next;
    return next;
  }

  const current = (await readFromDisk()) ?? memory ?? defaults();
  const next = withContactEmail({ ...current, ...patch });
  await persist(next);
  return next;
}

export async function publicSettings(): Promise<PublicOpsSettings> {
  const { adminPasswordHash: _hash, smtpPassword, ...rest } = await readSettings();
  return { ...rest, smtpPasswordSet: Boolean(smtpPassword) };
}

/** Effective credentials — environment values override the stored defaults. */
export async function adminCredentials() {
  const s = await readSettings();
  return {
    email: (process.env.SHIPPY_ADMIN_EMAIL || s.adminEmail).trim().toLowerCase(),
    passwordHash: process.env.SHIPPY_ADMIN_PASSWORD
      ? hashPassword(process.env.SHIPPY_ADMIN_PASSWORD)
      : s.adminPasswordHash,
    emailFrom: process.env.SHIPPY_EMAIL_FROM || s.emailFrom,
    contactEmail: process.env.SHIPPY_CONTACT_EMAIL || s.contactEmail,
  };
}

/**
 * Effective SMTP settings for the mailer. Environment values (SMTP_HOST,
 * SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD) override what the admin
 * saved, so a host can supply a real server without touching the console.
 */
export async function smtpConfig() {
  const s = await readSettings();
  const host = (process.env.SMTP_HOST || s.smtpHost || "").trim();
  const port = Number(process.env.SMTP_PORT || s.smtpPort) || 587;
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : Boolean(s.smtpSecure);
  return {
    host,
    port,
    secure,
    user: (process.env.SMTP_USER || s.smtpUser || "").trim(),
    password: process.env.SMTP_PASSWORD || s.smtpPassword || "",
    configured: Boolean(host),
  };
}

/** Session token handed to the console after a successful sign-in. */
export async function opsToken() {
  const { passwordHash } = await adminCredentials();
  return createHash("sha256").update(`shippy-ops:${passwordHash}`).digest("hex");
}
