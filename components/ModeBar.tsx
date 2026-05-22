"use client";

import { cn, formatCredits } from "@/lib/utils";
import {
  MODE_LABEL,
  MODE_DESC,
  MODE_BASE_COST,
  OUTPUT_LABEL,
  OUTPUT_DESC,
  OUTPUT_MULT,
  calculateCost,
  warningForCombo,
} from "@/lib/credits";
import type { ChatMode, OutputLength } from "@/lib/types";
import { AlertTriangle } from "lucide-react";

const MODES: ChatMode[] = ["quick", "normal", "detailed", "advanced", "master"];
const OUTPUTS: OutputLength[] = ["short", "default", "long", "veryLong", "max"];

export function ModeBar({
  mode,
  output,
  onMode,
  onOutput,
  balance,
}: {
  mode: ChatMode;
  output: OutputLength;
  onMode: (m: ChatMode) => void;
  onOutput: (o: OutputLength) => void;
  balance: number;
}) {
  const cost = calculateCost(mode, output);
  const warn = warningForCombo(mode, output);
  const after = balance - cost;

  return (
    <div className="card p-3 space-y-3">
      <div>
        <div className="text-xs text-ink-dim mb-1.5">대화 모드</div>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => onMode(m)}
              title={MODE_DESC[m]}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs border transition-colors",
                mode === m
                  ? "bg-accent text-black border-accent"
                  : "border-bg-border text-ink-soft hover:text-ink hover:border-bg-hover"
              )}
            >
              {MODE_LABEL[m]}
              <span className="ml-1 text-[10px] opacity-75">{MODE_BASE_COST[m]}C</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="text-xs text-ink-dim mb-1.5">출력량</div>
        <div className="flex flex-wrap gap-1.5">
          {OUTPUTS.map((o) => (
            <button
              key={o}
              onClick={() => onOutput(o)}
              title={OUTPUT_DESC[o]}
              className={cn(
                "px-2.5 py-1 rounded-md text-xs border transition-colors",
                output === o
                  ? "bg-info/15 text-info border-info/50"
                  : "border-bg-border text-ink-soft hover:text-ink hover:border-bg-hover"
              )}
            >
              {OUTPUT_LABEL[o]}
              <span className="ml-1 text-[10px] opacity-70">x{OUTPUT_MULT[o]}</span>
            </button>
          ))}
        </div>
      </div>
      {warn && (
        <div className="flex items-start gap-2 text-xs bg-warn/10 border border-warn/30 text-warn rounded-md p-2">
          <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          <span>{warn}</span>
        </div>
      )}
      <div className="flex items-center justify-between text-xs pt-1 border-t border-bg-border">
        <div className="text-ink-dim">
          이번 대화 예상 소모 <span className="text-accent font-semibold">{formatCredits(cost)}</span>
        </div>
        <div className="text-ink-dim">
          보유 {formatCredits(balance)} → 전송 후 {" "}
          <span className={cn(after < 0 ? "text-danger" : "text-ink")}>{formatCredits(Math.max(0, after))}</span>
        </div>
      </div>
    </div>
  );
}
