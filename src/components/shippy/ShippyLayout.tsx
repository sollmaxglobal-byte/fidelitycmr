import type { ReactNode } from "react";
import { ShippyHeader } from "./ShippyHeader";
import { ShippyFooter } from "./ShippyFooter";
import { ShippyChat } from "./ShippyChat";

export function ShippyLayout({ children }: { children: ReactNode }) {
  return (
    <div className="shippy font-inter min-h-screen bg-gray-50">
      <ShippyHeader />
      <main>{children}</main>
      <ShippyFooter />
      <ShippyChat />
    </div>
  );
}
