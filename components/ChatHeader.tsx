"use client";

import Link from "next/link";
import { ChevronLeft, Sliders, Crown } from "lucide-react";
import { CreditBadge } from "./CreditBadge";
import type { Simulation } from "@/lib/types";

export function ChatHeader({
  simulation,
  onOpenPanel,
}: {
  simulation: Simulation;
  onOpenPanel: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 bg-bg/90 backdrop-blur border-b border-bg-border">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <Link
          href="/my"
          className="w-9 h-9 rounded-pill bg-bg-soft border border-bg-border text-ink-soft hover:text-ink hover:border-lime/30 flex items-center justify-center"
          aria-label="뒤로"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="avatar bg-lime/15 border border-lime/40 text-lime !w-9 !h-9">
          <Crown className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <div className="text-sm font-semibold text-ink truncate">
              {simulation.title}
            </div>
            <span className="badge-accent shrink-0">BETA</span>
          </div>
          <div className="text-[10px] text-ink-dim">
            Simora Chatbot · 국가 운영 시뮬 · {simulation.country_name}
          </div>
        </div>
        <CreditBadge />
        <button
          onClick={onOpenPanel}
          className="w-9 h-9 rounded-pill bg-bg-soft border border-bg-border text-ink-soft hover:text-ink hover:border-lime/30 flex items-center justify-center"
          aria-label="시뮬 상태"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
