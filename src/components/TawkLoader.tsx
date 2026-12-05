import { useEffect } from "react";
import { getChatWidget } from "@/lib/shippy.functions";

// Default Tawk.to widget for this site. Admins can override it in Admin → Settings → Live chat.
const DEFAULT_TAWK_PROPERTY_ID = "6b143b8ee2258aa1a4459c65";
const DEFAULT_TAWK_WIDGET_ID = "default";

/**
 * Loads the Tawk.to live chat widget site-wide.
 *
 * Property ID, widget ID and the on/off switch come from the operations console
 * (Admin → Settings → Live chat). Until an ID is saved the default widget is
 * used, and the admin console itself never loads chat.
 */
export function TawkLoader() {
  useEffect(() => {
    // Live chat belongs on the public site only, never inside the admin console.
    if (window.location.pathname.startsWith("/admin")) return;

    let cancelled = false;
    (async () => {
      let enabled = true;
      let propertyId = "";
      let widgetId = "";
      try {
        const config = await getChatWidget();
        enabled = config.enabled;
        propertyId = config.propertyId;
        widgetId = config.widgetId;
      } catch {
        // Settings unreachable — fall back to the default widget below.
      }
      if (cancelled || !enabled) return;

      const property = propertyId || DEFAULT_TAWK_PROPERTY_ID;
      const widget = widgetId || DEFAULT_TAWK_WIDGET_ID;
      if (document.getElementById("tawk-livechat-script")) return;

      // Standard Tawk.to embed
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as unknown as Record<string, any>;
      w.Tawk_API = w.Tawk_API || {};
      w.Tawk_LoadStart = new Date();

      const s = document.createElement("script");
      s.id = "tawk-livechat-script";
      s.async = true;
      s.src = `https://embed.tawk.to/${property}/${widget}`;
      s.charset = "UTF-8";
      // No crossorigin attribute: it forces a CORS fetch and Tawk only sends
      // CORS headers for whitelisted domains, which breaks local/preview loads.
      s.onerror = () => {
        /* chat widget unavailable — fail silently */
      };
      document.body.appendChild(s);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
