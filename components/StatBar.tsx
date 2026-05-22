"use client";

import { cn } from "@/lib/utils";

export function StatBar({
  label,
  value,
  max = 100,
  tone,
}: {
  label: string;
  value: number;
  max?: number;
  tone?: "danger" | "ok" | "warn";
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const color =
    tone === "danger"
      ? "bg-danger"
      : tone === "warn"
      ? "bg-warn"
      : tone === "ok"
      ? "bg-ok"
      : pct < 30
      ? "bg-danger"
      : pct < 55
      ? "bg-warn"
      : "bg-ok";
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-ink-soft">{label}</span>
        <span className="text-ink font-medium">{Math.round(value)}</span>
      </div>
      <div className="h-1.5 bg-bg-soft rounded-full overflow-hidden">
        <div className={cn("h-full transition-all", color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
