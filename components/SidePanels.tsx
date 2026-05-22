"use client";

import { useState, useEffect } from "react";
import {
  getNote,
  getFactions,
  getCharacters,
  getRegions,
  getDiplomacy,
  getEvents,
  getLedger,
  updateNote,
} from "@/lib/store";
import type {
  UserNote,
  Faction,
  Character,
  Region,
  DiplomaticRelation,
  EventLog,
  CreditLedger,
} from "@/lib/types";
import { activeNoteCost, NOTE_FREE_LIMIT } from "@/lib/credits";
import { cn, formatCredits } from "@/lib/utils";

type TabKey = "notes" | "world" | "events" | "characters" | "factions" | "diplomacy" | "credits";

const TABS: { key: TabKey; label: string }[] = [
  { key: "notes", label: "유저노트" },
  { key: "world", label: "세계관 DB" },
  { key: "events", label: "사건 로그" },
  { key: "characters", label: "인물" },
  { key: "factions", label: "조직/정당" },
  { key: "diplomacy", label: "외교" },
  { key: "credits", label: "크레딧" },
];

export function SidePanels({ simId }: { simId: string }) {
  const [tab, setTab] = useState<TabKey>("notes");
  const [, force] = useState(0);

  useEffect(() => {
    const handler = () => force((x) => x + 1);
    window.addEventListener("statelua:update", handler);
    return () => window.removeEventListener("statelua:update", handler);
  }, []);

  return (
    <div className="card flex flex-col h-full">
      <div className="flex flex-wrap gap-1 p-2 border-b border-bg-border bg-bg-soft rounded-t-xl">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs transition-colors",
              tab === t.key
                ? "bg-bg-card text-ink border border-bg-border"
                : "text-ink-soft hover:text-ink hover:bg-bg-hover"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto p-3">
        {tab === "notes" && <NotesTab simId={simId} />}
        {tab === "world" && <WorldTab simId={simId} />}
        {tab === "events" && <EventsTab simId={simId} />}
        {tab === "characters" && <CharactersTab simId={simId} />}
        {tab === "factions" && <FactionsTab simId={simId} />}
        {tab === "diplomacy" && <DiplomacyTab simId={simId} />}
        {tab === "credits" && <CreditsTab />}
      </div>
    </div>
  );
}

function NotesTab({ simId }: { simId: string }) {
  const note = getNote(simId) as UserNote | undefined;
  const [text, setText] = useState(note?.raw_text ?? "");
  const [activeLimit, setActiveLimit] = useState(note?.active_character_limit ?? NOTE_FREE_LIMIT);
  useEffect(() => {
    setText(note?.raw_text ?? "");
    setActiveLimit(note?.active_character_limit ?? NOTE_FREE_LIMIT);
  }, [note?.id, note?.raw_text, note?.active_character_limit]);

  const cost = activeNoteCost(activeLimit);

  function save() {
    if (!note) return;
    updateNote(simId, { raw_text: text, active_character_limit: activeLimit });
  }

  if (!note) return <div className="text-xs text-ink-dim">유저노트 없음</div>;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-ink-dim">
        <span>저장 자체는 무료. AI 반영 범위에만 크레딧이 소모됩니다.</span>
        <span>{text.length.toLocaleString()}자</span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="input min-h-[280px] font-mono text-[12px]"
        placeholder="당신의 세계관을 자유롭게 적어주세요. 길이 제한 없음."
      />
      <div className="card-soft p-2.5 space-y-2">
        <div className="text-xs text-ink-soft">
          활성 반영 범위 (AI가 실제 대화에 참조할 글자 수)
        </div>
        <input
          type="range"
          min={500}
          max={Math.max(NOTE_FREE_LIMIT, text.length)}
          step={500}
          value={activeLimit}
          onChange={(e) => setActiveLimit(Number(e.target.value))}
          className="w-full accent-accent"
        />
        <div className="flex items-center justify-between text-xs">
          <span className="text-ink-soft">활성 {activeLimit.toLocaleString()}자</span>
          <span>
            기본 {NOTE_FREE_LIMIT.toLocaleString()}자 무료 / 추가 {formatCredits(cost)}{" "}
            <span className="text-ink-dim">(전송 시 자동 차감)</span>
          </span>
        </div>
      </div>
      <button className="btn-primary w-full" onClick={save}>유저노트 저장</button>
    </div>
  );
}

function WorldTab({ simId }: { simId: string }) {
  const factions = getFactions(simId);
  const characters = getCharacters(simId);
  const regions = getRegions(simId);
  const diplomacy = getDiplomacy(simId);
  return (
    <div className="space-y-3 text-xs">
      <DBSection title="조직/정당" count={factions.length}>
        {factions.slice(0, 8).map((f) => (
          <div key={f.id} className="card-soft p-2">
            <div className="flex justify-between">
              <div className="font-medium text-ink">{f.name}</div>
              <span className="badge">{f.relationship_to_player}</span>
            </div>
            <div className="text-ink-dim mt-0.5">{f.type} · {f.ideology} · 영향력 {f.influence}</div>
          </div>
        ))}
      </DBSection>
      <DBSection title="인물" count={characters.length}>
        {characters.slice(0, 8).map((c) => (
          <div key={c.id} className="card-soft p-2">
            <div className="flex justify-between">
              <div className="font-medium text-ink">{c.name}</div>
              <span className="text-ink-dim">{c.role}</span>
            </div>
            <div className="text-ink-dim mt-0.5">{c.faction} · 영향력 {c.influence}</div>
          </div>
        ))}
      </DBSection>
      <DBSection title="지역" count={regions.length}>
        {regions.slice(0, 8).map((r) => (
          <div key={r.id} className="card-soft p-2">
            <div className="flex justify-between">
              <div className="font-medium text-ink">{r.name}</div>
              <span className="badge">{r.status}</span>
            </div>
            <div className="text-ink-dim mt-0.5">{r.type}</div>
          </div>
        ))}
      </DBSection>
      <DBSection title="외교관계" count={diplomacy.length}>
        {diplomacy.slice(0, 8).map((d) => (
          <div key={d.id} className="card-soft p-2">
            <div className="flex justify-between">
              <div className="font-medium text-ink">{d.target_name}</div>
              <span className="badge">{d.status}</span>
            </div>
            <div className="text-ink-dim mt-0.5">관계 {d.relation_score} · 긴장 {d.tension_level}</div>
          </div>
        ))}
      </DBSection>
    </div>
  );
}

function DBSection({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <div className="text-ink-soft font-medium">{title}</div>
        <span className="badge">{count}</span>
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function EventsTab({ simId }: { simId: string }) {
  const events = getEvents(simId) as EventLog[];
  if (events.length === 0) {
    return <div className="text-xs text-ink-dim">아직 기록된 사건이 없습니다.</div>;
  }
  return (
    <div className="space-y-2 text-xs">
      {events.map((e) => (
        <div key={e.id} className="card-soft p-2.5">
          <div className="flex items-center justify-between">
            <div className="font-medium text-ink">{e.title}</div>
            <span
              className={cn(
                "badge",
                e.importance === "치명" && "badge-danger",
                e.importance === "높음" && "badge-warn",
                e.importance === "보통" && "badge-info"
              )}
            >
              {e.importance}
            </span>
          </div>
          <div className="text-ink-dim mt-0.5">{e.date_label}</div>
          <div className="text-ink-soft mt-1">{e.content}</div>
          <div className="flex gap-1 mt-1.5">
            {e.tags.map((t) => (
              <span key={t} className="badge text-[10px]">#{t}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CharactersTab({ simId }: { simId: string }) {
  const chars = getCharacters(simId) as Character[];
  if (chars.length === 0) return <div className="text-xs text-ink-dim">인물 데이터 없음</div>;
  return (
    <div className="space-y-1.5 text-xs">
      {chars.map((c) => (
        <div key={c.id} className="card-soft p-2.5">
          <div className="flex justify-between">
            <div className="font-medium text-ink">{c.name}</div>
            <span className="text-ink-dim">{c.role}</span>
          </div>
          <div className="text-ink-soft mt-1">{c.description}</div>
          <div className="flex gap-2 mt-1.5 text-ink-dim">
            <span className="badge">{c.faction}</span>
            <span className="badge">영향력 {c.influence}</span>
            <span className="badge">{c.stance}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function FactionsTab({ simId }: { simId: string }) {
  const fs = getFactions(simId) as Faction[];
  if (fs.length === 0) return <div className="text-xs text-ink-dim">조직 데이터 없음</div>;
  return (
    <div className="space-y-1.5 text-xs">
      {fs.map((f) => (
        <div key={f.id} className="card-soft p-2.5">
          <div className="flex justify-between">
            <div className="font-medium text-ink">{f.name}</div>
            <span
              className={cn(
                "badge",
                f.relationship_to_player === "우호" && "badge-ok",
                f.relationship_to_player === "긴장" && "badge-warn",
                f.relationship_to_player === "적대" && "badge-danger"
              )}
            >
              {f.relationship_to_player}
            </span>
          </div>
          <div className="text-ink-soft mt-1">{f.description}</div>
          <div className="flex gap-1 mt-1.5">
            <span className="badge">{f.type}</span>
            <span className="badge">{f.ideology}</span>
            <span className="badge">영향력 {f.influence}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function DiplomacyTab({ simId }: { simId: string }) {
  const ds = getDiplomacy(simId) as DiplomaticRelation[];
  if (ds.length === 0) return <div className="text-xs text-ink-dim">외교 관계 데이터 없음</div>;
  return (
    <div className="space-y-1.5 text-xs">
      {ds.map((d) => (
        <div key={d.id} className="card-soft p-2.5">
          <div className="flex justify-between">
            <div className="font-medium text-ink">{d.target_name}</div>
            <span
              className={cn(
                "badge",
                d.status === "동맹" && "badge-ok",
                d.status === "긴장" && "badge-warn",
                (d.status === "적대" || d.status === "전쟁") && "badge-danger"
              )}
            >
              {d.status}
            </span>
          </div>
          <div className="text-ink-soft mt-1">{d.notes}</div>
          <div className="flex gap-1 mt-1.5">
            <span className="badge">관계 {d.relation_score}</span>
            <span className="badge">긴장 {d.tension_level}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CreditsTab() {
  const ledger = getLedger() as CreditLedger[];
  if (ledger.length === 0) return <div className="text-xs text-ink-dim">크레딧 내역 없음</div>;
  return (
    <div className="space-y-1 text-xs">
      {ledger.slice(0, 50).map((l) => (
        <div key={l.id} className="flex items-center justify-between card-soft p-2">
          <div>
            <div className="text-ink">{l.description}</div>
            <div className="text-ink-dim text-[10px]">{new Date(l.created_at).toLocaleString("ko-KR")}</div>
          </div>
          <div className="text-right">
            <div
              className={cn(
                "font-medium",
                l.type === "spend" ? "text-danger" : l.type === "charge" ? "text-accent" : "text-info"
              )}
            >
              {l.type === "spend" ? "-" : "+"}
              {formatCredits(l.amount)}
            </div>
            <div className="text-ink-dim text-[10px]">잔액 {formatCredits(l.balance_after)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
