"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Coins, Settings, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ensureInitialized, getCredits } from "@/lib/store";
import { formatCredits } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const [credits, setCredits] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    ensureInitialized();
    setMounted(true);
    setCredits(getCredits());
    const handler = () => setCredits(getCredits());
    window.addEventListener("statelua:update", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("statelua:update", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const linkCls = (href: string) =>
    cn(
      "px-3 py-1.5 rounded-md text-sm transition-colors",
      pathname === href
        ? "text-ink bg-bg-hover"
        : "text-ink-soft hover:text-ink hover:bg-bg-hover"
    );

  return (
    <header className="sticky top-0 z-30 border-b border-bg-border bg-bg/85 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-8 h-8 rounded-md bg-accent/15 border border-accent/40 flex items-center justify-center group-hover:bg-accent/25">
            <Sparkles className="w-4 h-4 text-accent" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold tracking-tight">StateLua</div>
            <div className="text-[10px] text-ink-dim">by PeixeLua</div>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          <Link href="/" className={linkCls("/")}>홈</Link>
          <Link href="/new" className={linkCls("/new")}>새 시뮬레이션</Link>
          <Link href="/credits" className={linkCls("/credits")}>크레딧</Link>
          <Link href="/settings" className={linkCls("/settings")}>설정</Link>
        </nav>
        <div className="flex items-center gap-2">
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
