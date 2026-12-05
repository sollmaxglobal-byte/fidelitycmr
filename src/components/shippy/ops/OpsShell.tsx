import type { ComponentType, ReactNode } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { NavoraMark } from "../NavoraLogo";

export type OpsTabItem = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

/**
 * Standalone shell for the operations console: the public site header, footer
 * and chat bubble stay out of the admin area, so signing in shows only the
 * admin panel.
 */
export function OpsShell({
  siteName,
  adminEmail,
  tabs,
  active,
  onTab,
  onSignOut,
  children,
}: {
  siteName: string;
  adminEmail: string;
  tabs: OpsTabItem[];
  active: string;
  onTab: (id: string) => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const navButton = (id: string, label: string, Icon: OpsTabItem["icon"], mobile: boolean) => {
    const isActive = active === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => onTab(id)}
        aria-current={isActive ? "page" : undefined}
        className={
          mobile
            ? `flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? "bg-blue-600 text-white" : "bg-white/5 text-slate-200 hover:bg-white/10"
              }`
            : `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`
        }
      >
        <Icon className="h-4 w-4" />
        {label}
      </button>
    );
  };

  return (
    <div className="shippy flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-950 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex items-center gap-3 px-5 py-5">
          <NavoraMark variant="light" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{siteName}</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-400">
              Operations console
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Admin sections">
          {tabs.map((tab) => navButton(tab.id, tab.label, tab.icon, false))}
        </nav>

        <div className="border-t border-white/10 px-4 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Signed in as
          </p>
          <p className="mt-1 truncate text-sm font-medium text-white">{adminEmail || "Administrator"}</p>
          <div className="mt-3 flex gap-2">
            <a
              href="/"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/5"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Website
            </a>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-2 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-slate-950 px-4 py-3 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <NavoraMark variant="light" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{siteName}</p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-blue-400">
                  Operations console
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/"
                aria-label="Open website"
                className="rounded-lg border border-white/15 p-2 text-slate-200 transition-colors hover:bg-white/5"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="rounded-lg border border-white/15 p-2 text-slate-200 transition-colors hover:bg-white/5"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <nav className="mt-3 grid grid-cols-2 gap-2" aria-label="Admin sections">
            {tabs.map((tab) => navButton(tab.id, tab.label, tab.icon, true))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
