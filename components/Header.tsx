"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Coins, Settings, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ensureInitialized, getCredits } from "@/lib/store";
import { formatCredits } from "@/lib/utils";

const NAV: { href: string; label: string; match?: (p: string) => boolean }[] = [
  { href: "/", label: "홈", match: (p) => p === "/" },
  { href: "/chatbots", label: "시뮬 챗봇", match: (p) => p.startsWith("/chatbots") },
  { href: "/new", label: "국가 운영 베타", match: (p) => p === "/new" || p.startsWith("/sim/") },
  { href: "/credits", label: "크레딧", match: (p) => p.startsWith("/credits") },
  { href: "/my", label: "내 시뮬레이션", match: (p) => p.startsWith("/my") },
  { href: "/settings", label: "설정", match: (p) => p.startsWith("/settings") },
];

export function Header() {
  const pathname = usePathname();
  const [credits, setCredits] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    ensureInitialized();
    setMounted(true);
    setCredits(getCredits());
    const handler = () => setCredits(getCredits());
    window.addEventListener("simora:update", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("simora:update", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const linkCls = (active: boolean) =>
    cn(
      "px-3 py-1.5 rounded-md text-sm transition-colors whitespace-nowrap",
      active
        ? "text-ink bg-bg-hover"
        : "text-ink-soft hover:text-ink hover:bg-bg-hover"
    );

  return (
    <header className="sticky top-0 z-30 border-b border-bg-border bg-bg/85 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className="w-8 h-8 rounded-md bg-accent/15 border border-accent/40 flex items-center justify-center group-hover:bg-accent/25">
            <Sparkles className="w-4 h-4 text-accent" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight">Simora</div>
            <div className="text-[10px] text-ink-dim">by PeixeLua</div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-1 overflow-x-auto">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={linkCls(n.match ? n.match(pathname) : pathname === n.href)}
            >
              {n.label}
              {n.href === "/new" && (
                <span className="ml-1.5 text-[10px] text-accent">BETA</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          <Link href="/credits" className="badge-accent gap-1 hidden sm:inline-flex">
            <Coins className="w-3.5 h-3.5" />
            {mounted ? formatCredits(credits) : "—"}
          </Link>
          <Link href="/settings" className="btn-ghost px-2 py-2 md:hidden">
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
