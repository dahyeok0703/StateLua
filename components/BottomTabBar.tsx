"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, MessageCircle, Coins, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "홈", icon: Home, match: (p: string) => p === "/" },
  { href: "/chatbots", label: "탐색", icon: Compass, match: (p: string) => p.startsWith("/chatbots") },
  {
    href: "/my",
    label: "채팅",
    icon: MessageCircle,
    match: (p: string) => p.startsWith("/my") || p === "/new",
  },
  { href: "/credits", label: "크레딧", icon: Coins, match: (p: string) => p.startsWith("/credits") },
  { href: "/settings", label: "설정", icon: Settings, match: (p: string) => p.startsWith("/settings") },
];

export function BottomTabBar() {
  const pathname = usePathname();
  return (
    <nav className="absolute bottom-0 left-0 right-0 z-30 px-3 pb-3 pt-2 pointer-events-none">
      <div className="pointer-events-auto bg-bg-soft/95 backdrop-blur border border-bg-border rounded-pill flex items-center justify-around px-2 py-1.5 shadow-frame">
        {TABS.map((t) => {
          const active = t.match(pathname || "");
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(active ? "bottom-tab-active" : "bottom-tab", "min-w-[52px]")}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
