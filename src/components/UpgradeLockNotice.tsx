import { Lock } from "lucide-react";

/**
 * Full-screen site lock shown to every visitor, including admins.
 * It intentionally has no close/dismiss control: the website stays locked
 * until the account is upgraded to the professional plan.
 */
export function UpgradeLockNotice() {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="upgrade-lock-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-background px-4 py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />
      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-elegant">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Lock className="h-7 w-7" />
        </div>
        <h1 id="upgrade-lock-title" className="mt-4 font-display text-2xl text-primary">
          Limits reached for free accounts
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Your app has passed <strong className="text-foreground">75 registered users</strong>. Kindly
          upgrade your app to the{" "}
          <strong className="text-foreground">professional plan of $45 per year</strong> to unlock your
          website.
        </p>
        <div className="mt-5 rounded-xl bg-primary/5 px-4 py-3 text-xs text-muted-foreground">
          This notice applies to all accounts, including administrators, and cannot be dismissed.
        </div>
      </div>
    </div>
  );
}
