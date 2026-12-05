import { useEffect, useState } from "react";
import { getSiteInfo } from "@/lib/shippy.functions";

/** Shown until the admin's saved settings arrive. */
export const FALLBACK_SITE_NAME = "Navora Logistics";
/** The website admin email, shown until the admin's saved settings arrive. */
export const FALLBACK_CONTACT_EMAIL = "navoralogisticsltd@gmail.com";

export type SiteInfo = { siteName: string; contactEmail: string };

const fallback: SiteInfo = {
  siteName: FALLBACK_SITE_NAME,
  contactEmail: FALLBACK_CONTACT_EMAIL,
};

let cached: SiteInfo | null = null;
let pending: Promise<SiteInfo> | null = null;

function loadSiteInfo(): Promise<SiteInfo> {
  if (!pending) {
    pending = getSiteInfo()
      .then((info) => {
        cached = {
          siteName: info.siteName || FALLBACK_SITE_NAME,
          contactEmail: info.contactEmail || FALLBACK_CONTACT_EMAIL,
        };
        return cached;
      })
      .catch(() => fallback);
  }
  return pending;
}

/** Keeps the cached brand in sync right after the admin saves a new name. */
export function setCachedSiteName(name: string) {
  cached = { ...(cached ?? fallback), siteName: name || FALLBACK_SITE_NAME };
  pending = Promise.resolve(cached);
}

/**
 * The website name and contact inbox configured in the admin console. One
 * shared request per page load keeps the header, footer and invoice in step.
 */
export function useSiteInfo() {
  const [info, setInfo] = useState(cached ?? fallback);

  useEffect(() => {
    let active = true;
    loadSiteInfo().then((value) => {
      if (active) setInfo(value);
    });
    return () => {
      active = false;
    };
  }, []);

  return info;
}

export function useSiteName() {
  return useSiteInfo().siteName;
}
