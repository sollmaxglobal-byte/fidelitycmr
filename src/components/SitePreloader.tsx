import { useEffect, useState } from "react";

// Keep the brand visible long enough to register, but never let it linger.
const MIN_VISIBLE_MS = 650;
const MAX_VISIBLE_MS = 2600;

/**
 * Site-wide first-load preloader.
 *
 * Rendered inside the server shell so its markup paints before hydration, then
 * fades out once the document is ready (or after MAX_VISIBLE_MS). A CSS-only
 * failsafe in styles.css also hides it if JavaScript never runs.
 */
export function SitePreloader() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (hidden) return;

    const startedAt = performance.now();
    let timer: number | undefined;

    const dismiss = () => {
      const remaining = Math.max(0, MIN_VISIBLE_MS - (performance.now() - startedAt));
      timer = window.setTimeout(() => setHidden(true), remaining);
    };

    if (document.readyState === "complete") {
      dismiss();
    } else {
      window.addEventListener("load", dismiss, { once: true });
      // Never hold the page hostage on slow assets.
      timer = window.setTimeout(() => setHidden(true), MAX_VISIBLE_MS);
    }

    const skip = () => setHidden(true);
    window.addEventListener("pointerdown", skip, { once: true });
    window.addEventListener("keydown", skip, { once: true });

    return () => {
      window.removeEventListener("load", dismiss);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      if (timer) window.clearTimeout(timer);
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <div id="site-preloader" role="status" aria-label="Loading Shippy Express">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary-600">
          <img
            src="/shippy/logo-mark.jpg"
            alt="Shippy Express"
            className="h-12 w-12 animate-bounce object-contain"
          />
        </div>
        <div className="mt-4 flex items-center justify-center space-x-2">
          {[0, 0.2, 0.4].map((delay) => (
            <div
              key={delay}
              className="h-3 w-3 animate-bounce rounded-full bg-primary-600"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
