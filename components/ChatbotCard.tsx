"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatbotCardProps {
  name: string;
  desc: string;
  icon: ReactNode;
  available: boolean;
  href?: string;
  cta?: string;
  meta?: string;
}

export function ChatbotCard({
  name,
  desc,
  icon,
  available,
  href,
  cta = "시작하기",
  meta,
}: ChatbotCardProps) {
  const inner = (
    <div
      className={cn(
        "card-lg p-4 h-full flex flex-col transition-colors",
        available
          ? "hover:border-lime/40 cursor-pointer"
          : "opacity-60"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "avatar",
            available
              ? "bg-lime/10 border border-lime/30 text-lime"
              : "bg-bg-soft border border-bg-border text-ink-dim"
          )}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="font-semibold text-ink truncate">{name}</div>
            {available ? (
              <span className="badge-accent shrink-0">BETA</span>
            ) : (
              <span className="badge shrink-0">Coming Soon</span>
            )}
          </div>
          <p className="text-xs text-ink-soft mt-1 leading-relaxed">{desc}</p>
          {meta && <div className="text-[10px] text-ink-dim mt-1">{meta}</div>}
        </div>
      </div>
      {available && (
        <div className="mt-3 flex justify-end">
          <span className="text-[11px] text-lime font-medium inline-flex items-center gap-0.5">
            {cta}
            <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      )}
    </div>
  );

  if (available && href) return <Link href={href}>{inner}</Link>;
  return inner;
}
