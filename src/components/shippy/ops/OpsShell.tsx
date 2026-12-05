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
  const navClass = (isActive: boolean) =>
    `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-slate-900 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <div className="shippy flex min-h-screen bg-slate-50 text-slate-900">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <NavoraMark />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{siteName}</p>
            <p className="text-xs text-slate-500">Admin console</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Admin sections">
          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Menu
          </p>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTab(tab.id)}
                aria-current={active === tab.id ? "page" : undefined}
                className={navClass(active === tab.id)}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 px-4 py-4">
          <p className="text-xs text-slate-500">Signed in</p>
          <p className="mt-0.5 truncate text-sm font-medium text-slate-900">
            {adminEmail || "Administrator"}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Website
            </a>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <NavoraMark />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{siteName}</p>
                <p className="text-xs text-slate-500">Admin console</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <a
                href="/"
                aria-label="Open website"
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
          <nav className="grid grid-cols-2 gap-1.5 px-3 pb-3" aria-label="Admin sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTab(tab.id)}
                  aria-current={active === tab.id ? "page" : undefined}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    active === tab.id
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
