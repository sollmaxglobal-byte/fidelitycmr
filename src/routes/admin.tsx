import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList, LayoutDashboard, PackagePlus, Settings2, Wallet } from "lucide-react";
import { NavoraLogo } from "@/components/shippy/NavoraLogo";
import { OpsLoginCard } from "@/components/shippy/ops/OpsLoginCard";
import { OpsOverviewTab } from "@/components/shippy/ops/OpsOverviewTab";
import { OpsNewShipmentTab } from "@/components/shippy/ops/OpsNewShipmentTab";
import { OpsPaymentsTab } from "@/components/shippy/ops/OpsPaymentsTab";
import { OpsTrackingListTab } from "@/components/shippy/ops/OpsTrackingListTab";
import { OpsSettingsTab } from "@/components/shippy/ops/OpsSettingsTab";
import { OpsShell, type OpsTabItem } from "@/components/shippy/ops/OpsShell";
import { OpsPageHeader } from "@/components/shippy/ops/OpsUi";
import { setCachedSiteName, useSiteName } from "@/hooks/useSiteName";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Operations Console" }, { name: "robots", content: "noindex" }],
  }),
  component: OpsConsolePage,
});

const TOKEN_KEY = "shippy_ops_token";
const EMAIL_KEY = "shippy_ops_email";

type Tab = "overview" | "tracking" | "list" | "payments" | "settings";

const TABS: (OpsTabItem & { description: string })[] = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    description: "Live shipments, fees and the notification log.",
  },
  {
    id: "tracking",
    label: "Add tracking",
    icon: PackagePlus,
    description: "Register a shipment and publish its first update.",
  },
  {
    id: "list",
    label: "Tracking list",
    icon: ClipboardList,
    description: "Every tracking number created in the console.",
  },
  {
    id: "payments",
    label: "Payments",
    icon: Wallet,
    description: "Control the payment methods customers see.",
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings2,
    description: "Website name, admin access, email and live chat.",
  },
];

function OpsConsolePage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");

  const resolvedName = useSiteName();
  const [siteName, setSiteName] = useState(resolvedName);
  useEffect(() => setSiteName(resolvedName), [resolvedName]);

  useEffect(() => {
    setToken(localStorage.getItem(TOKEN_KEY));
    setEmail(localStorage.getItem(EMAIL_KEY) ?? "");
    setReady(true);
  }, []);

  const signIn = useCallback((next: string, signedInEmail: string) => {
    localStorage.setItem(TOKEN_KEY, next);
    localStorage.setItem(EMAIL_KEY, signedInEmail);
    setEmail(signedInEmail);
    setToken(next);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setToken(null);
    setEmail("");
    setTab("overview");
  }, []);

  if (!ready) {
    return (
      <div className="shippy flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Loading console…
      </div>
    );
  }

  if (!token) {
    return (
      <div className="shippy flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <NavoraLogo variant="light" name={siteName} />
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-blue-400">
              Operations console
            </p>
          </div>
          <OpsLoginCard onSignedIn={signIn} />
          <p className="mt-6 text-center text-xs text-slate-500">
            This console is private. Sign-in details are managed inside Settings.
          </p>
        </div>
      </div>
    );
  }

  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];

  return (
    <OpsShell
      siteName={siteName}
      adminEmail={email}
      tabs={TABS}
      active={tab}
      onTab={(id) => setTab(id as Tab)}
      onSignOut={signOut}
    >
      <OpsPageHeader title={activeTab.label} description={activeTab.description} />

      {tab === "overview" && (
        <OpsOverviewTab
          token={token}
          onExpired={signOut}
          onOpenTrackingList={() => setTab("list")}
        />
      )}
      {tab === "tracking" && <OpsNewShipmentTab token={token} onExpired={signOut} />}
      {tab === "list" && <OpsTrackingListTab token={token} onExpired={signOut} />}
      {tab === "payments" && <OpsPaymentsTab token={token} onExpired={signOut} />}
      {tab === "settings" && (
        <OpsSettingsTab
          token={token}
          onExpired={signOut}
          onToken={(next) => signIn(next, email)}
          onSiteName={(name) => {
            setCachedSiteName(name);
            setSiteName(name);
          }}
        />
      )}
    </OpsShell>
  );
}
