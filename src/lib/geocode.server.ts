import type { Place } from "@/data/shipments";

type NominatimHit = {
  lat: string;
  lon: string;
  display_name?: string;
  address?: Record<string, string>;
};

const cache = new Map<string, Place | null>();

/**
 * Resolve a free-text location typed by the operations team into a map point.
 * The admin console has no fixed location list: staff work worldwide and type
 * any city/country. OpenStreetMap's Nominatim service (no API key) does the
 * lookup, and results are cached per process.
 */
export async function geocodePlace(query: string): Promise<Place | null> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return null;
  const key = trimmed.toLowerCase();
  if (cache.has(key)) return cache.get(key) ?? null;

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", trimmed);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    url.searchParams.set("addressdetails", "1");

    const response = await fetch(url, {
      headers: {
        "User-Agent": "NavoraLogistics/1.0 (navoralogisticsltd@gmail.com)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return null;

    const hits = (await response.json()) as NominatimHit[];
    const hit = hits[0];
    if (!hit) {
      cache.set(key, null);
      return null;
    }

    const address = hit.address ?? {};
    const city =
      address.city ||
      address.town ||
      address.village ||
      address.municipality ||
      address.county ||
      address.state ||
      "";
    const country = address.country || "";
    const label = [city, country].filter(Boolean).join(", ") || trimmed;
    const lat = Number(hit.lat);
    const lng = Number(hit.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

    const place: Place = { label, city: city || trimmed, country, lat, lng };
    cache.set(key, place);
    return place;
  } catch {
    // Network hiccup or timeout: let the caller fall back instead of caching.
    return null;
  }
}
