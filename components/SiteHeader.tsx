"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { CreditBadge } from "./CreditBadge";
import { cn } from "@/lib/utils";
import { ensureInitialized } from "@/lib/store";

const NAV: { href: string; label: string; match?: (p: string) => boolean }[] = [
  { href: "/", label: "홈", match: (p) => p === "/" },
  { href: "/chatbots", label: "탐색", match: (p) => p.startsWith("/chatbots") },
  {
    href: "/my",
    label: "내 채팅",
    match: (p) => p.startsWith("/my") || p === "/new",
  },
  { href: "/credits", label: "크레딧", match: (p) => p.startsWith("/credits") },
  { href: "/settings", label: "설정", match: (p) => p.startsWith("/settings") },
];

export function SiteHeader({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    ensureInitialized();
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-bg-border bg-bg/85 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-8 h-8 rounded-lg bg-lime/15 border border-lime/30 flex items-center justify-center">
            <span className="text-lime font-bold text-sm">S</span>
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-ink">Simora</div>
            <div className="text-[10px] text-ink-dim">by PeixeLua</div>
          </div>
        </Link>

        {!compact && (
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map((n) => {
              const active = n.match ? n.match(pathname || "") : pathname === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm transition-colors",
                    active
                      ? "text-ink bg-bg-hover"
                      : "text-ink-soft hover:text-ink hover:bg-bg-hover"
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <CreditBadge />
          {!compact && (
            <button
              onClick={() => setOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded-md border border-bg-border bg-bg-soft text-ink-soft hover:text-ink flex items-center justify-center"
              aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            >
              {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile dropdown */}
      {!compact && open && (
        <div className="md:hidden border-t border-bg-border bg-bg/95">
          <nav className="mx-auto max-w-6xl px-4 py-2 flex flex-col">
            {NAV.map((n) => {
              const active = n.match ? n.match(pathname || "") : pathname === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "py-2.5 px-3 text-sm rounded-md transition-colors",
                    active
                      ? "text-lime bg-lime/10"
                      : "text-ink-soft hover:text-ink hover:bg-bg-hover"
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
