import { promises as fs } from "node:fs";
import path from "node:path";
import type { Place, Shipment, ShipmentStatus, TrackingEvent } from "@/data/shipments";
import {
  confirmationEmail,
  createdEmail,
  deliverMail,
  updateEmail,
} from "@/lib/shippy-mail.server";
import { geocodePlace } from "@/lib/geocode.server";
import { listJson, readJson, storageReady, writeJson } from "@/lib/shippy-storage.server";

export type Subscriber = { email: string; trackingNumber: string; createdAt: string };
export type OutboxItem = {
  id: string;
  to: string;
  subject: string;
  status: "sent" | "queued" | "failed";
  createdAt: string;
  error?: string;
};

type Store = { shipments: Shipment[]; subscribers: Subscriber[]; outbox: OutboxItem[] };

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(DATA_DIR, "shipments.json");

/** Paths inside the durable Supabase storage bucket (production). */
const SHIPMENT_DIR = "shipments";
const SUBSCRIBERS_FILE = "subscribers.json";
const OUTBOX_FILE = "outbox.json";

/**
 * Last copy this process read or wrote. Only used when the store file cannot be
 * read at all (e.g. a read-only serverless filesystem).
 */
let memory: Store | null = null;

const emptyStore = (): Store => ({ shipments: [], subscribers: [], outbox: [] });

function normalise(value: string) {
  return value.trim().toUpperCase();
}

/** Storage object names must be safe for any tracking number the console accepts. */
function recordKey(value: string) {
  return normalise(value).replace(/[^A-Z0-9-]/g, "-");
}

const shipmentPath = (number: string) => `${SHIPMENT_DIR}/${recordKey(number)}.json`;

function mailId() {
  return `mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Emails the shipment's receiver and records the result in the outbox. Every
 * shipment carries the recipient's email, so the receiver is notified
 * automatically when it is created and on every later tracking update.
 */
async function notifyReceiver(
  shipment: Shipment,
  mail: { subject: string; html: string; text: string },
): Promise<OutboxItem[]> {
  const email = shipment.recipient.email?.trim().toLowerCase();
  if (!email) return [];
  const result = await deliverMail({
    to: email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
  return [
    {
      id: mailId(),
      to: email,
      subject: mail.subject,
      status: result.status,
      createdAt: new Date().toISOString(),
      error: result.error,
    },
  ];
}

// ---------------------------------------------------------------------------
// File fallback: used in local development, where .data/ is writable.
// ---------------------------------------------------------------------------

/**
 * Reads the store from disk on every call. The file is tiny, and the console is
 * served by more than one process/instance (dev-server restarts, a second
 * instance, serverless invocations). A long-lived in-memory cache made those
 * instances disagree: a shipment created by one was missing from the admin
 * panel and "not found" on the public tracking page.
 */
async function load(): Promise<Store> {
  try {
    const parsed = JSON.parse(await fs.readFile(STORE_FILE, "utf8")) as Partial<Store>;
    memory = {
      shipments: parsed.shipments ?? [],
      subscribers: parsed.subscribers ?? [],
      outbox: parsed.outbox ?? [],
    };
    return memory;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      // No store yet: start empty and let the next change create the file.
      // Writing here used to race with a shipment being created at the same
      // time and overwrite it with an empty store.
      memory = emptyStore();
      return memory;
    }
    // Unreadable file or read-only filesystem: keep serving this instance's
    // copy so the console keeps working instead of dropping every shipment.
    return memory ?? emptyStore();
  }
}

/**
 * Runs store changes one at a time. Every change reads the file, edits it and
 * writes the whole file back, so two requests handled together (the console
 * loads the shipment list and a new tracking number at once) used to write
 * from stale copies: the later write dropped the shipment the other had just
 * saved, which made a freshly created tracking number invisible in the
 * console and "invalid" on the public tracking page.
 */
let queue: Promise<unknown> = Promise.resolve();

function serialize<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** Writes the store to disk. Returns false when the file could not be saved. */
async function persist(store: Store): Promise<boolean> {
  memory = store;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    // Write then rename so a reader never sees a half-written store. The
    // random suffix keeps concurrent writers from picking the same temp file.
    const tmp = `${STORE_FILE}.${process.pid}.${Date.now()}.${Math.random()
      .toString(36)
      .slice(2, 10)}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
    await fs.rename(tmp, STORE_FILE);
    return true;
  } catch (error) {
    // Serverless hosts (e.g. Vercel) ship a read-only filesystem: keep the
    // values in memory, but let the caller tell the user nothing was saved.
    console.warn("[shipments] could not persist store:", error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Durable storage helpers (production).
// ---------------------------------------------------------------------------

async function storageGetShipment(number: string) {
  return readJson<Shipment>(shipmentPath(number));
}

async function storageListShipments() {
  const names = await listJson(SHIPMENT_DIR);
  // One unreadable object must not hide every other shipment from the console.
  const results = await Promise.allSettled(
    names.map((name) => readJson<Shipment>(`${SHIPMENT_DIR}/${name}`)),
  );
  return results
    .flatMap((result) => (result.status === "fulfilled" && result.value ? [result.value] : []))
    .sort((a, b) => b.shippedAt.localeCompare(a.shippedAt));
}

async function storageSubscribers() {
  return (await readJson<Record<string, Subscriber[]>>(SUBSCRIBERS_FILE)) ?? {};
}

async function storageOutbox() {
  return (await readJson<OutboxItem[]>(OUTBOX_FILE)) ?? [];
}

// ---------------------------------------------------------------------------
// Public API used by the server functions.
// ---------------------------------------------------------------------------

/**
 * Builds a tracking number the store has never used: the admin's prefix plus
 * random digits, padded to the configured maximum length.
 */
export async function generateTrackingNumber(prefix: string, maxLength: number) {
  const taken = new Set<string>();
  if (await storageReady()) {
    for (const name of await listJson(SHIPMENT_DIR)) taken.add(name.replace(/\.json$/, ""));
  } else {
    const store = await load();
    for (const shipment of store.shipments) taken.add(recordKey(shipment.trackingNumber));
  }

  const cleanPrefix =
    normalise(prefix)
      .replace(/[^A-Z0-9-]/g, "")
      .slice(0, 8) || "NAV-";
  const total = Math.min(20, Math.max(cleanPrefix.length + 3, Math.round(maxLength) || 12));
  const digits = total - cleanPrefix.length;

  for (let attempt = 0; attempt < 100; attempt += 1) {
    let suffix = "";
    for (let i = 0; i < digits; i += 1) suffix += Math.floor(Math.random() * 10);
    const candidate = `${cleanPrefix}${suffix}`;
    if (!taken.has(recordKey(candidate))) return candidate;
  }
  // Every random draw collided: fall back to a timestamp suffix that still fits.
  return `${cleanPrefix}${Date.now().toString().slice(-digits)}`;
}

export async function findShipment(trackingNumber: string) {
  if (await storageReady()) {
    const shipment = await storageGetShipment(trackingNumber);
    if (!shipment) return { found: false as const };
    const subscribers = await storageSubscribers();
    return {
      found: true as const,
      shipment,
      subscribers: (subscribers[recordKey(shipment.trackingNumber)] ?? []).length,
    };
  }

  const store = await load();
  const shipment = store.shipments.find(
    (s) => normalise(s.trackingNumber) === normalise(trackingNumber),
  );
  if (!shipment) return { found: false as const };
  return {
    found: true as const,
    shipment,
    subscribers: store.subscribers.filter(
      (s) => normalise(s.trackingNumber) === normalise(shipment.trackingNumber),
    ).length,
  };
}

export function addSubscriber(trackingNumber: string, email: string) {
  return serialize(() => addSubscriberNow(trackingNumber, email));
}

async function addSubscriberNow(trackingNumber: string, email: string) {
  const useStorage = await storageReady();
  const store = useStorage ? null : await load();
  const shipment = useStorage
    ? await storageGetShipment(trackingNumber)
    : store!.shipments.find((s) => normalise(s.trackingNumber) === normalise(trackingNumber));
  if (!shipment) return { ok: false as const, message: "Tracking number not found." };

  const key = recordKey(shipment.trackingNumber);
  const subscribers = useStorage ? await storageSubscribers() : null;
  const list = useStorage
    ? (subscribers![key] ?? [])
    : store!.subscribers.filter(
        (s) => normalise(s.trackingNumber) === normalise(shipment.trackingNumber),
      );
  const exists = list.some((s) => s.email === email);

  const mail = await confirmationEmail(shipment);
  const result = await deliverMail({
    to: email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
  });
  const outboxItem: OutboxItem = {
    id: mailId(),
    to: email,
    subject: mail.subject,
    status: result.status,
    createdAt: new Date().toISOString(),
    error: result.error,
  };

  if (useStorage) {
    if (!exists) {
      subscribers![key] = [
        ...list,
        { email, trackingNumber: shipment.trackingNumber, createdAt: new Date().toISOString() },
      ];
    }
    try {
      await writeJson(SUBSCRIBERS_FILE, subscribers);
      const outbox = await storageOutbox();
      await writeJson(OUTBOX_FILE, [outboxItem, ...outbox].slice(0, 40));
    } catch {
      return { ok: false as const, message: "Could not save your subscription. Please try again." };
    }
  } else {
    if (!exists) {
      store!.subscribers.push({
        email,
        trackingNumber: shipment.trackingNumber,
        createdAt: new Date().toISOString(),
      });
    }
    store!.outbox.unshift(outboxItem);
    store!.outbox = store!.outbox.slice(0, 40);
    if (!(await persist(store!))) {
      return { ok: false as const, message: "Could not save your subscription. Please try again." };
    }
  }

  return {
    ok: true as const,
    alreadySubscribed: exists,
    emailStatus: result.status,
    message: exists
      ? "This email is already subscribed to updates."
      : result.status === "sent"
        ? "Confirmation email sent. You will be notified on every update."
        : "You are subscribed. A confirmation email has been queued.",
  };
}

export type CreateShipmentInput = {
  trackingNumber: string;
  status: ShipmentStatus;
  mode: string;
  origin: Place;
  destination: Place;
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
  feeAmount: number;
  feeNote: string;
};

function buildShipment(input: CreateShipmentInput): Shipment {
  const now = new Date().toISOString();
  return {
    trackingNumber: input.trackingNumber,
    status: input.status,
    mode: input.mode,
    weightKg: input.weightKg,
    pieces: input.pieces,
    dimensions: input.dimensions || "—",
    shippedAt: now,
    pickupAt: now,
    expectedAt: input.expectedAt,
    updatedAt: now,
    origin: input.origin,
    current: input.origin,
    destination: input.destination,
    sender: {
      name: input.senderName || "—",
      address: input.origin.label,
      phone: input.senderPhone || "—",
    },
    recipient: {
      name: input.recipientName || "—",
      address: input.destination.label,
      phone: input.recipientPhone || "—",
      email: input.recipientEmail || undefined,
    },
    dutyFee: 0,
    dutyPaid: false,
    feeAmount: input.feeAmount,
    feeNote: input.feeNote,
    events: [
      {
        id: `${input.trackingNumber}-${Date.now()}`,
        status: input.status,
        location: input.origin.label,
        comment: input.comment || "Shipment registered in the operations console.",
        at: now,
      },
    ],
  };
}

export function createShipment(input: CreateShipmentInput) {
  return serialize(() => createShipmentNow(input));
}

async function createShipmentNow(input: CreateShipmentInput) {
  if (await storageReady()) {
    if (await storageGetShipment(input.trackingNumber)) {
      return { ok: false as const, message: "That tracking number already exists." };
    }
    const shipment = buildShipment(input);
    try {
      await writeJson(shipmentPath(input.trackingNumber), shipment);
    } catch {
      return { ok: false as const, message: "The shipment could not be saved. Please try again." };
    }
    const notifications = await notifyReceiver(shipment, await createdEmail(shipment));
    if (notifications.length) {
      try {
        const outbox = await storageOutbox();
        await writeJson(OUTBOX_FILE, [...notifications, ...outbox].slice(0, 40));
      } catch (error) {
        console.warn("[shipments] could not record created-shipment email:", error);
      }
    }
    return { ok: true as const, shipment, notified: notifications.length };
  }

  const store = await load();
  const exists = store.shipments.some(
    (s) => normalise(s.trackingNumber) === normalise(input.trackingNumber),
  );
  if (exists) return { ok: false as const, message: "That tracking number already exists." };

  const shipment = buildShipment(input);
  store.shipments.unshift(shipment);
  if (!(await persist(store))) {
    return { ok: false as const, message: "The shipment could not be saved. Please try again." };
  }
  const notifications = await notifyReceiver(shipment, await createdEmail(shipment));
  if (notifications.length) {
    store.outbox = [...notifications, ...store.outbox].slice(0, 40);
    await persist(store);
  }
  return { ok: true as const, shipment, notified: notifications.length };
}

export type AddTrackingUpdateInput = {
  trackingNumber: string;
  status: ShipmentStatus;
  location: string;
  comment: string;
  feeAmount?: number;
  feeNote?: string;
};

export function addTrackingUpdate(input: AddTrackingUpdateInput) {
  return serialize(() => addTrackingUpdateNow(input));
}

async function addTrackingUpdateNow(input: AddTrackingUpdateInput) {
  const useStorage = await storageReady();
  const store = useStorage ? null : await load();
  const shipment = useStorage
    ? await storageGetShipment(input.trackingNumber)
    : store!.shipments.find((s) => normalise(s.trackingNumber) === normalise(input.trackingNumber));
  if (!shipment) return { ok: false as const, message: "Tracking number not found." };

  const event: TrackingEvent = {
    id: `${shipment.trackingNumber}-${Date.now()}`,
    status: input.status,
    location: input.location || shipment.current.label,
    comment: input.comment,
    at: new Date().toISOString(),
  };

  shipment.events.unshift(event);
  shipment.status = input.status;
  shipment.updatedAt = event.at;
  if (input.location) {
    // Staff work worldwide and type the location manually: resolve it to
    // coordinates so the live map moves with the shipment.
    const place = await geocodePlace(input.location);
    shipment.current = place ?? { ...shipment.current, label: input.location };
  }
  if (input.status === "Delivered") {
    shipment.current = shipment.destination;
  }
  // The fee is set by the operations team and shown on the public invoice.
  if (input.feeAmount !== undefined) {
    shipment.feeAmount = Math.max(0, input.feeAmount);
    shipment.feeNote = input.feeNote ?? "";
  }

  const mail = await updateEmail(shipment, event);
  const key = recordKey(shipment.trackingNumber);
  const subscribers = useStorage ? await storageSubscribers() : null;
  const subscriberList = useStorage
    ? (subscribers![key] ?? [])
    : store!.subscribers.filter(
        (s) => normalise(s.trackingNumber) === normalise(shipment.trackingNumber),
      );

  // The receiver gets every update automatically, alongside anyone who
  // subscribed on the tracking page. Duplicates are sent once.
  const recipients: string[] = [];
  for (const subscriber of subscriberList) {
    const email = subscriber.email.trim().toLowerCase();
    if (email && !recipients.includes(email)) recipients.push(email);
  }
  const receiver = shipment.recipient.email?.trim().toLowerCase();
  if (receiver && !recipients.includes(receiver)) recipients.push(receiver);

  const newOutbox: OutboxItem[] = [];
  for (const email of recipients) {
    const result = await deliverMail({
      to: email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    newOutbox.push({
      id: mailId(),
      to: email,
      subject: mail.subject,
      status: result.status,
      createdAt: new Date().toISOString(),
      error: result.error,
    });
  }

  if (useStorage) {
    try {
      await writeJson(shipmentPath(shipment.trackingNumber), shipment);
      if (newOutbox.length) {
        const outbox = await storageOutbox();
        await writeJson(OUTBOX_FILE, [...newOutbox, ...outbox].slice(0, 40));
      }
    } catch {
      return { ok: false as const, message: "The update could not be saved. Please try again." };
    }
  } else {
    store!.outbox = [...newOutbox, ...store!.outbox].slice(0, 40);
    if (!(await persist(store!))) {
      return { ok: false as const, message: "The update could not be saved. Please try again." };
    }
  }

  return { ok: true as const, shipment, notified: recipients.length };
}

export async function adminOverview() {
  if (await storageReady()) {
    const shipments = await storageListShipments();
    const subscribers = await storageSubscribers();
    const outbox = await storageOutbox();
    return {
      shipments: shipments.map((s) => ({
        trackingNumber: s.trackingNumber,
        status: s.status,
        createdAt: s.shippedAt,
        updatedAt: s.updatedAt,
        origin: s.origin.label,
        destination: s.destination.label,
        fee: s.feeAmount ?? 0,
        subscribers: (subscribers[recordKey(s.trackingNumber)] ?? []).length,
        events: s.events.length,
      })),
      outbox: outbox.slice(0, 12),
    };
  }

  const store = await load();
  return {
    shipments: store.shipments.map((s) => ({
      trackingNumber: s.trackingNumber,
      status: s.status,
      createdAt: s.shippedAt,
      updatedAt: s.updatedAt,
      origin: s.origin.label,
      destination: s.destination.label,
      fee: s.feeAmount ?? 0,
      subscribers: store.subscribers.filter(
        (sub) => normalise(sub.trackingNumber) === normalise(s.trackingNumber),
      ).length,
      events: s.events.length,
    })),
    outbox: store.outbox.slice(0, 12),
  };
}
