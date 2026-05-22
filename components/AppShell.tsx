"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "./SiteHeader";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isChat = pathname?.startsWith("/sim/");

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader compact={isChat} />
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
