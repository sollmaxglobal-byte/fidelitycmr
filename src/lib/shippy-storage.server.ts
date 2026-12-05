/**
 * Durable storage for the tracking console.
 *
 * The tracking console used to keep everything in `.data/*.json` next to the
 * source. That works on a long-running dev server, but production runs on
 * Vercel, whose serverless filesystem is read-only: creating a shipment wrote
 * nothing, so the console said it was saved while the admin list and the public
 * tracking page stayed empty.
 *
 * This module stores the same data in the app's Supabase project instead. The
 * bucket is private and only ever reached from server functions with the
 * service-role key, so tracking data is not exposed through the public API.
 * When no service-role key is configured (local development) every helper here
 * reports "not ready" and the file store is used as before.
 */
const BUCKET = "shippy-tracking";

let ready: Promise<boolean> | null = null;

function configured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

async function client() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function check(): Promise<boolean> {
  if (!configured()) return false;
  try {
    const supabase = await client();
    const { error } = await supabase.storage.createBucket(BUCKET, { public: false });
    if (error) {
      if (!/already exists|duplicate/i.test(error.message)) {
        console.warn("[shippy-storage] bucket unavailable:", error.message);
        return false;
      }
      // The bucket may have been created by another instance; make sure it is
      // private so shipments are only reachable through the server functions.
      await supabase.storage.updateBucket(BUCKET, { public: false });
    }
    const { error: listError } = await supabase.storage.from(BUCKET).list("", { limit: 1 });
    if (listError) {
      console.warn("[shippy-storage] bucket not readable:", listError.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[shippy-storage] not available:", (error as Error).message);
    return false;
  }
}

/**
 * True when the durable store is configured and reachable. Cached per process:
 * the bucket is created (or confirmed) once, not on every request.
 */
export function storageReady(): Promise<boolean> {
  if (!ready) ready = check();
  return ready;
}

export async function readJson<T>(path: string): Promise<T | null> {
  const supabase = await client();
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) {
    if (/not found|404|does not exist/i.test(error.message)) return null;
    throw new Error(error.message);
  }
  return JSON.parse(await data.text()) as T;
}

export async function writeJson(path: string, value: unknown): Promise<void> {
  const supabase = await client();
  const { error } = await supabase.storage.from(BUCKET).upload(path, JSON.stringify(value), {
    contentType: "application/json",
    upsert: true,
  });
  if (error) throw new Error(error.message);
}

/** File names (not full paths) inside a folder, e.g. every shipment object. */
export async function listJson(folder: string): Promise<string[]> {
  const supabase = await client();
  const { data, error } = await supabase.storage.from(BUCKET).list(folder, { limit: 1000 });
  if (error) throw new Error(error.message);
  return (data ?? []).map((item) => item.name).filter((name) => name.endsWith(".json"));
}
