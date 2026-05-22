"use client";

import Link from "next/link";
import { Bell, Settings } from "lucide-react";
import { CreditBadge } from "./CreditBadge";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur border-b border-bg-border">
      <div className="flex items-center justify-between px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-9 h-9 rounded-pill bg-lime/15 border border-lime/40 flex items-center justify-center group-hover:bg-lime/25 transition-colors">
            <span className="text-lime font-bold text-sm">S</span>
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight text-ink">Simora</div>
            <div className="text-[10px] text-ink-dim">by PeixeLua</div>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <CreditBadge />
          <button
            className="w-9 h-9 rounded-pill bg-bg-soft border border-bg-border text-ink-soft hover:text-ink hover:border-lime/30 flex items-center justify-center transition-colors"
            aria-label="알림"
          >
            <Bell className="w-4 h-4" />
          </button>
          <Link
            href="/settings"
            className="w-9 h-9 rounded-pill bg-bg-soft border border-bg-border text-ink-soft hover:text-ink hover:border-lime/30 flex items-center justify-center transition-colors"
            aria-label="설정"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
