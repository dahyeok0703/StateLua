"use client";

import { useState, useRef, useEffect } from "react";
import { Send, SlidersHorizontal, NotebookPen, ChevronUp, AlertTriangle } from "lucide-react";
import { cn, formatCredits } from "@/lib/utils";
import type { ChatMode, OutputLength } from "@/lib/types";
import {
  MODE_LABEL,
  MODE_DESC,
  MODE_BASE_COST,
  OUTPUT_LABEL,
  OUTPUT_DESC,
  OUTPUT_MULT,
  warningForCombo,
  calculateCost,
} from "@/lib/credits";

const MODES: ChatMode[] = ["quick", "normal", "detailed", "advanced", "master"];
const OUTPUTS: OutputLength[] = ["short", "default", "long", "veryLong", "max"];

const SHORT_MODE: Record<ChatMode, string> = {
  quick: "빠른",
  normal: "기본",
  detailed: "상세",
  advanced: "고급",
  master: "마스터",
};

export function ChatInputBar({
  text,
  onText,
  onSend,
  canSend,
  busy,
  mode,
  output,
  onMode,
  onOutput,
  credits,
  totalCost,
  noteCost,
}: {
  text: string;
  onText: (v: string) => void;
  onSend: () => void;
  canSend: boolean;
  busy: boolean;
  mode: ChatMode;
  output: OutputLength;
  onMode: (m: ChatMode) => void;
  onOutput: (o: OutputLength) => void;
  credits: number;
  totalCost: number;
  noteCost: number;
}) {
  const [open, setOpen] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const warn = warningForCombo(mode, output);
  const after = credits - totalCost;

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
  }, [text]);

  return (
    <div className="border-t border-bg-border bg-bg/95 backdrop-blur">
      {open && (
        <div className="px-3 pt-3 space-y-3 animate-fade-up">
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] text-ink-dim font-medium">대화 모드</span>
              <span className="text-[10px] text-ink-dim">{MODE_DESC[mode]}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m}
                  onClick={() => onMode(m)}
                  className={mode === m ? "chip-on" : "chip-off"}
                >
                  {SHORT_MODE[m]}
                  <span className="opacity-70 text-[10px]">{MODE_BASE_COST[m]}C</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-[11px] text-ink-dim font-medium">출력량</span>
              <span className="text-[10px] text-ink-dim">{OUTPUT_DESC[output]}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {OUTPUTS.map((o) => (
                <button
                  key={o}
                  onClick={() => onOutput(o)}
                  className={output === o ? "chip-info-on" : "chip-off"}
                >
                  {OUTPUT_LABEL[o]}
                  <span className="opacity-70 text-[10px]">x{OUTPUT_MULT[o]}</span>
                </button>
              ))}
            </div>
          </div>
          {warn && (
            <div className="flex items-start gap-2 text-[11px] text-warn bg-warn/10 border border-warn/30 rounded-2xl px-3 py-2">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>{warn}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-[11px] text-ink-dim px-1">
            <span>이번 대화 예상 소모</span>
            <span>
              <span className="text-lime font-semibold">
                {formatCredits(calculateCost(mode, output) + noteCost)}
              </span>{" "}
              · 전송 후 잔액{" "}
              <span className={cn(after < 0 ? "text-danger" : "text-ink")}>
                {formatCredits(Math.max(0, after))}
              </span>
            </span>
          </div>
        </div>
      )}

      <div className="px-3 py-3 flex items-end gap-2">
        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "w-10 h-10 rounded-pill border flex items-center justify-center shrink-0 transition-all",
            open
              ? "bg-lime/15 border-lime/40 text-lime"
              : "bg-bg-soft border-bg-border text-ink-soft hover:text-ink"
          )}
          aria-label="모드 설정"
        >
          {open ? <ChevronUp className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
        </button>

        <div className="flex-1 bg-bg-soft border border-bg-border rounded-3xl px-4 py-2 flex items-end gap-2 focus-within:border-lime/45">
          <textarea
            ref={taRef}
            value={text}
            onChange={(e) => onText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder="AI에게 메시지를 보내세요…"
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-dim resize-none focus:outline-none py-2 max-h-[140px]"
            rows={1}
            disabled={busy}
          />
          <NotebookPen
            className="w-4 h-4 text-ink-dim shrink-0 mb-2.5"
            aria-hidden
          />
        </div>

        <button
          onClick={onSend}
          disabled={!canSend}
          className={cn(
            "h-10 px-3.5 rounded-pill shrink-0 inline-flex items-center gap-1.5 font-semibold text-sm transition-all",
            canSend
              ? "bg-lime text-lime-ink shadow-glow active:scale-[0.97]"
              : "bg-bg-soft text-ink-dim border border-bg-border"
          )}
          aria-label="보내기"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{formatCredits(totalCost)}</span>
        </button>
      </div>

      <div className="px-4 pb-2 text-[10px] text-ink-dim flex items-center justify-between">
        <span>
          {SHORT_MODE[mode]} · {OUTPUT_LABEL[output]}
        </span>
        <span>
          보유 {formatCredits(credits)}
          {noteCost > 0 && <> · 노트 +{formatCredits(noteCost)}</>}
        </span>
      </div>
    </div>
  );
}
