"use client";

import { usePathname } from "next/navigation";
import { AppHeader } from "./AppHeader";
import { BottomTabBar } from "./BottomTabBar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Chat route owns its own header/no tabs
  const isChat = pathname?.startsWith("/sim/");

  return (
    <div className="app-frame flex flex-col relative">
      {!isChat && <AppHeader />}
      <div
        className={`flex-1 flex flex-col ${
          isChat ? "" : "pb-24"
        } overflow-x-hidden`}
      >
        {children}
      </div>
      {!isChat && <BottomTabBar />}
    </div>
  );
}
