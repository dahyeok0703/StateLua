"use client";

import { useEffect, useState } from "react";
import {
  ensureInitialized,
  getSettings,
  resetAll,
  saveSettings,
} from "@/lib/store";
import type { ChatMode, OutputLength } from "@/lib/types";
import {
  MODE_LABEL,
  MODE_DESC,
  OUTPUT_LABEL,
  OUTPUT_DESC,
} from "@/lib/credits";
import { cn } from "@/lib/utils";

const MODES: ChatMode[] = ["quick", "normal", "detailed", "advanced", "master"];
const OUTPUTS: OutputLength[] = ["short", "default", "long", "veryLong", "max"];

const SHORT_MODE: Record<ChatMode, string> = {
  quick: "빠른",
  normal: "기본",
  detailed: "상세",
  advanced: "고급",
  master: "마스터",
};

export default function SettingsPage() {
  const [defMode, setDefMode] = useState<ChatMode>("normal");
  const [defOutput, setDefOutput] = useState<OutputLength>("default");
  const [autoEv, setAutoEv] = useState(true);
  const [autoDB, setAutoDB] = useState(true);
  const [mock, setMock] = useState(true);

  useEffect(() => {
    ensureInitialized();
    const s = getSettings();
    setDefMode(s.default_mode);
    setDefOutput(s.default_output);
    setAutoEv(s.auto_event_log);
    setAutoDB(s.auto_db_update);
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setMock(d?.mock ?? true))
      .catch(() => setMock(true));
  }, []);

  return (
    <div className="px-5 pt-3 pb-6 space-y-5">
      <header className="space-y-0.5 pt-1">
        <h1 className="text-xl font-bold">설정</h1>
        <p className="text-xs text-ink-soft">
          기본 대화 모드와 자동 기억 동작을 조정합니다.
        </p>
      </header>

      <section className="card-lg p-4 space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-sm font-semibold">기본 대화 모드</h2>
          <span className="text-[10px] text-ink-dim">{MODE_DESC[defMode]}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => {
                setDefMode(m);
                saveSettings({ default_mode: m });
              }}
              className={defMode === m ? "chip-on" : "chip-off"}
            >
              {SHORT_MODE[m]}
            </button>
          ))}
        </div>
      </section>

      <section className="card-lg p-4 space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-sm font-semibold">기본 출력량</h2>
          <span className="text-[10px] text-ink-dim">{OUTPUT_DESC[defOutput]}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {OUTPUTS.map((o) => (
            <button
              key={o}
              onClick={() => {
                setDefOutput(o);
                saveSettings({ default_output: o });
              }}
              className={defOutput === o ? "chip-info-on" : "chip-off"}
            >
              {OUTPUT_LABEL[o]}
            </button>
          ))}
        </div>
      </section>

      <section className="card-lg p-4 space-y-1">
        <h2 className="text-sm font-semibold px-1 mb-2">자동 기억</h2>
        <Toggle
          label="자동 사건 로그 저장"
          desc="AI 응답에서 추출된 새 사건을 사건 로그에 자동 기록"
          checked={autoEv}
          onChange={(v) => {
            setAutoEv(v);
            saveSettings({ auto_event_log: v });
          }}
        />
        <Toggle
          label="자동 DB 업데이트"
          desc="수치 변화 / 인물 / 조직 / 외교 변경을 자동 반영"
          checked={autoDB}
          onChange={(v) => {
            setAutoDB(v);
            saveSettings({ auto_db_update: v });
          }}
        />
      </section>

      <section className="card-lg p-4">
        <h2 className="text-sm font-semibold px-1 mb-2">AI 모드 상태</h2>
        <div className="card-soft p-3 text-xs flex items-center justify-between">
          <span>
            현재{" "}
            <span className={cn("font-semibold", mock ? "text-warn" : "text-ok")}>
              {mock ? "Mock AI Provider" : "실제 API 연결됨"}
            </span>
          </span>
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              mock ? "bg-warn animate-pulse" : "bg-ok"
            )}
          />
        </div>
        <div className="text-[10px] text-ink-dim mt-2 px-1">
          OPENAI_API_KEY / ANTHROPIC_API_KEY 환경변수를 설정하면 자동으로 실제 모델로 전환됩니다.
        </div>
      </section>

      <section className="card-lg p-4 space-y-2">
        <h2 className="text-sm font-semibold px-1">데이터</h2>
        <p className="text-[11px] text-ink-dim px-1">
          로컬에 저장된 모든 시뮬레이션, 메시지, 크레딧 내역을 초기화합니다.
        </p>
        <button
          className="btn-danger w-full"
          onClick={() => {
            if (confirm("정말 모든 로컬 데이터를 초기화하시겠습니까?")) {
              resetAll();
              location.href = "/";
            }
          }}
        >
          전체 초기화
        </button>
      </section>

      <p className="text-[10px] text-ink-dim text-center pt-2">
        Simora by PeixeLua
      </p>
    </div>
  );
}

function Toggle({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start justify-between gap-3 cursor-pointer py-2.5 px-1">
      <div className="min-w-0">
        <div className="text-sm text-ink">{label}</div>
        {desc && <div className="text-[11px] text-ink-dim mt-0.5">{desc}</div>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={cn(
          "w-11 h-6 rounded-pill transition-colors shrink-0 relative",
          checked ? "bg-lime" : "bg-bg-border"
        )}
        style={checked ? { boxShadow: "0 0 16px rgba(163,255,18,0.35)" } : undefined}
      >
        <span
          className={cn(
            "absolute top-0.5 w-5 h-5 rounded-full transition-all",
            checked ? "left-[22px] bg-lime-ink" : "left-0.5 bg-bg-card"
          )}
        />
      </button>
    </label>
  );
}
