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
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-10 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">설정</h1>
        <p className="text-sm text-ink-soft">
          기본 대화 모드와 자동 기억 동작을 조정합니다.
        </p>
      </header>

      <Section title="기본 대화 모드" desc="새 메시지를 보낼 때 자동 선택되는 모드입니다.">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => {
                setDefMode(m);
                saveSettings({ default_mode: m });
              }}
              className={cn(
                "card-soft p-3 text-left transition-colors",
                defMode === m
                  ? "border-lime/50 bg-lime/8"
                  : "hover:border-bg-hover"
              )}
            >
              <div className="font-medium text-ink text-sm">{MODE_LABEL[m]}</div>
              <div className="text-[11px] text-ink-dim mt-1 leading-relaxed">
                {MODE_DESC[m]}
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="기본 출력량">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {OUTPUTS.map((o) => (
            <button
              key={o}
              onClick={() => {
                setDefOutput(o);
                saveSettings({ default_output: o });
              }}
              className={cn(
                "card-soft p-3 text-left transition-colors",
                defOutput === o
                  ? "border-info/50 bg-info/8"
                  : "hover:border-bg-hover"
              )}
            >
              <div className="font-medium text-ink text-sm">{OUTPUT_LABEL[o]}</div>
              <div className="text-[11px] text-ink-dim mt-1 leading-relaxed">
                {OUTPUT_DESC[o]}
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="자동 기억">
        <Toggle
          label="자동 사건 로그 저장"
          desc="AI 응답에서 추출된 새 사건을 사건 로그에 자동 기록합니다."
          checked={autoEv}
          onChange={(v) => {
            setAutoEv(v);
            saveSettings({ auto_event_log: v });
          }}
        />
        <Toggle
          label="자동 DB 업데이트"
          desc="수치 변화, 인물, 조직, 외교 변경을 자동 반영합니다."
          checked={autoDB}
          onChange={(v) => {
            setAutoDB(v);
            saveSettings({ auto_db_update: v });
          }}
        />
      </Section>

      <Section title="AI 모드 상태">
        <div className="card-soft p-3 flex items-center justify-between text-sm">
          <span>
            현재{" "}
            <span className={cn("font-semibold", mock ? "text-warn" : "text-ok")}>
              {mock ? "Mock AI Provider" : "실제 API 연결됨"}
            </span>
          </span>
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              mock ? "bg-warn" : "bg-ok"
            )}
          />
        </div>
        <div className="text-[11px] text-ink-dim mt-2">
          OPENAI_API_KEY / ANTHROPIC_API_KEY 환경변수를 설정하면 자동으로 실제 모델로 전환됩니다.
        </div>
      </Section>

      <Section title="데이터" desc="로컬에 저장된 모든 시뮬레이션, 메시지, 크레딧 내역을 초기화합니다.">
        <button
          className="btn-danger"
          onClick={() => {
            if (confirm("정말 모든 로컬 데이터를 초기화하시겠습니까?")) {
              resetAll();
              location.href = "/";
            }
          }}
        >
          전체 초기화
        </button>
      </Section>

      <p className="text-[11px] text-ink-dim text-center pt-2">
        Simora by PeixeLua
      </p>
    </div>
  );
}

function Section({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card-lg p-5 space-y-3">
      <div>
        <h2 className="font-semibold text-ink">{title}</h2>
        {desc && <p className="text-xs text-ink-dim mt-1">{desc}</p>}
      </div>
      {children}
    </section>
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
    <label className="flex items-start justify-between gap-3 cursor-pointer py-2">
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
