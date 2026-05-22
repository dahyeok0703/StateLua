"use client";

import Link from "next/link";
import { ChevronLeft, Sliders, Crown } from "lucide-react";
import type { Simulation } from "@/lib/types";

export function ChatHeader({
  simulation,
  onOpenPanel,
}: {
  simulation: Simulation;
  onOpenPanel: () => void;
}) {
  return (
    <header className="border-b border-bg-border bg-bg-soft/60 backdrop-blur">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <Link
          href="/my"
          className="w-9 h-9 rounded-md bg-bg-soft border border-bg-border text-ink-soft hover:text-ink hover:border-lime/30 flex items-center justify-center"
          aria-label="뒤로"
        >
          <ChevronLeft className="w-4 h-4" />
        </Link>
        <div className="avatar bg-lime/15 border border-lime/30 text-lime !w-9 !h-9">
          <Crown className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <div className="text-sm font-semibold text-ink truncate">
              {simulation.title}
            </div>
            <span className="badge-accent shrink-0">BETA</span>
          </div>
          <div className="text-[10px] text-ink-dim truncate">
            Simora Chatbot · 국가 운영 시뮬 · {simulation.country_name}
          </div>
        </div>
        <button
          onClick={onOpenPanel}
          className="lg:hidden w-9 h-9 rounded-md bg-bg-soft border border-bg-border text-ink-soft hover:text-ink hover:border-lime/30 flex items-center justify-center"
          aria-label="시뮬 상태"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
