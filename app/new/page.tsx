"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createSimulation,
  ensureInitialized,
  getCredits,
  replaceWorldDB,
  spendCredits,
} from "@/lib/store";
import type {
  Genre,
  LeaderRole,
  RealismLevel,
  ResponseStyle,
} from "@/lib/types";
import {
  ANALYSIS_COSTS,
  ANALYSIS_LABEL,
  AnalysisDepth,
  activeNoteCost,
  NOTE_FREE_LIMIT,
  NOTE_EXTRA_BLOCK,
  NOTE_EXTRA_COST,
} from "@/lib/credits";
import { DEMO_USER_NOTE } from "@/lib/demo";
import { Loader2, Save, Sparkles, Send, Crown, Lock } from "lucide-react";
import { formatCredits } from "@/lib/utils";

const NATION_GENRES: Genre[] = [
  "현대정치",
  "대체역사",
  "전쟁위기",
  "경제위기",
  "판타지국가",
  "SF국가",
  "도시국가",
  "제국운영",
];

type CategoryKey = "nation" | "wuxia" | "fantasy" | "soccer" | "life" | "company" | "alt-history" | "free";

const CATEGORIES: { key: CategoryKey; label: string; available: boolean }[] = [
  { key: "nation", label: "국가 운영 시뮬", available: true },
  { key: "wuxia", label: "무협 시뮬", available: false },
  { key: "fantasy", label: "판타지 시뮬", available: false },
  { key: "soccer", label: "축구선수 시뮬", available: false },
  { key: "life", label: "인생 시뮬", available: false },
  { key: "company", label: "기업 운영 시뮬", available: false },
  { key: "alt-history", label: "대체역사 시뮬", available: false },
  { key: "free", label: "자유 시뮬", available: false },
];

const ROLES: LeaderRole[] = [
  "대통령",
  "총리",
  "국왕",
  "황제",
  "독재자",
  "군정 지도자",
  "반군 지도자",
  "총독",
  "행정관",
  "기타",
];

const REALISMS: RealismLevel[] = ["느슨함", "보통", "현실적", "냉혹한 현실주의"];
const STYLES: ResponseStyle[] = [
  "대통령 보고서식",
  "관료 보고서식",
  "뉴스식",
  "소설식",
  "게임마스터식",
  "복합 시점",
];
const DEPTHS: AnalysisDepth[] = ["basic", "detailed", "ultra"];

export default function NewSimPage() {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryKey>("nation");
  const [title, setTitle] = useState("새 시뮬레이션");
  const [genre, setGenre] = useState<Genre>("현대정치");
  const [role, setRole] = useState<LeaderRole>("대통령");
  const [realism, setRealism] = useState<RealismLevel>("현실적");
  const [style, setStyle] = useState<ResponseStyle>("복합 시점");
  const [dateLabel, setDateLabel] = useState("2032년 1월 1일");
  const [country, setCountry] = useState("가상국가");
  const [leaderName, setLeaderName] = useState("이름 미정");
  const [note, setNote] = useState("");
  const [activeLimit, setActiveLimit] = useState(NOTE_FREE_LIMIT);
  const [depth, setDepth] = useState<AnalysisDepth>("basic");
  const [credits, setCredits] = useState(0);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    ensureInitialized();
    setCredits(getCredits());
    const handler = () => setCredits(getCredits());
    window.addEventListener("simora:update", handler);
    return () => window.removeEventListener("simora:update", handler);
  }, []);

  const noteCost = activeNoteCost(activeLimit);
  const analysisCost = ANALYSIS_COSTS[depth];

  async function saveOnly() {
    const { simulation } = createSimulation({
      title,
      genre,
      leader_role: role,
      realism_level: realism,
      response_style: style,
      current_date_label: dateLabel,
      country_name: country,
      leader_name: leaderName,
      note_text: note,
      active_limit: activeLimit,
    });
    setInfo(`저장됨: ${simulation.title}`);
    router.push(`/sim/${simulation.id}`);
  }

  async function analyzeAndStart(start: boolean) {
    if (!note.trim()) {
      setInfo("유저노트를 입력해주세요.");
      return;
    }
    if (credits < analysisCost) {
      setInfo(`크레딧 부족. ${ANALYSIS_LABEL[depth]} 비용은 ${formatCredits(analysisCost)} 입니다.`);
      return;
    }
    setBusy(true);
    setInfo(null);
    try {
      const { simulation } = createSimulation({
        title,
        genre,
        leader_role: role,
        realism_level: realism,
        response_style: style,
        current_date_label: dateLabel,
        country_name: country,
        leader_name: leaderName,
        note_text: note,
        active_limit: activeLimit,
      });
      spendCredits(analysisCost, `${ANALYSIS_LABEL[depth]} (${simulation.title})`);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          depth,
          userNote: note,
          genre,
          leaderRole: role,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      replaceWorldDB(simulation.id, {
        country_name: data.country_name || country,
        leader_name: data.leader_name || leaderName,
        factions: data.factions || [],
        characters: data.characters || [],
        regions: data.regions || [],
        diplomacy: data.diplomacy || [],
        initial_stats: data.initial_stats || {},
        potential_crises: data.potential_crises || [],
      });
      if (start) router.push(`/sim/${simulation.id}`);
      else setInfo("세계관 분석이 완료되었습니다.");
    } catch (e) {
      setInfo(e instanceof Error ? e.message : "분석 중 오류가 발생했습니다.");
    } finally {
      setBusy(false);
    }
  }

  function loadDemo() {
    setTitle("가상공화국 2032");
    setGenre("현대정치");
    setRole("대통령");
    setRealism("현실적");
    setStyle("복합 시점");
    setDateLabel("2032년 3월 12일");
    setCountry("가상공화국");
    setLeaderName("김민호");
    setNote(DEMO_USER_NOTE);
    setActiveLimit(4000);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">새 시뮬레이션 챗봇 만들기</h1>
        <p className="text-sm text-ink-soft mt-1">
          유저노트로 챗봇의 세계관, 인물, 규칙, 상황을 설정하세요. 현재 베타에서는{" "}
          <span className="text-accent">국가 운영 시뮬 챗봇</span>을 만들 수 있습니다.
        </p>
      </div>

      <section className="card p-4 space-y-3">
        <div className="label mb-0">시뮬 카테고리</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => c.available && setCategory(c.key)}
              disabled={!c.available}
              className={`card-soft p-3 text-left transition-colors ${
                category === c.key && c.available
                  ? "border-accent"
                  : c.available
                  ? "hover:border-bg-hover"
                  : "opacity-50 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-ink text-sm">{c.label}</div>
                {c.available ? (
                  <span className="badge-accent text-[10px]">BETA</span>
                ) : (
                  <Lock className="w-3 h-3 text-ink-dim" />
                )}
              </div>
              <div className="text-[11px] text-ink-dim mt-1">
                {c.available ? "지금 만들 수 있음" : "Coming Soon"}
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs text-ink-dim">
            <Crown className="w-3.5 h-3.5 text-accent" />
            국가 운영 시뮬 베타 — 기본 정보
          </div>
          <Field label="시뮬레이션 제목">
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="국가명">
            <input className="input" value={country} onChange={(e) => setCountry(e.target.value)} />
          </Field>
          <Field label="지도자명">
            <input className="input" value={leaderName} onChange={(e) => setLeaderName(e.target.value)} />
          </Field>
          <Field label="현재 시점 (날짜 라벨)">
            <input className="input" value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} />
          </Field>
        </div>
        <div className="card p-4 space-y-3">
          <Field label="장르">
            <Select value={genre} options={NATION_GENRES} onChange={(v) => setGenre(v as Genre)} />
          </Field>
          <Field label="지도자 역할">
            <Select value={role} options={ROLES} onChange={(v) => setRole(v as LeaderRole)} />
          </Field>
          <Field label="현실성 수준">
            <Select value={realism} options={REALISMS} onChange={(v) => setRealism(v as RealismLevel)} />
          </Field>
          <Field label="AI 응답 스타일">
            <Select value={style} options={STYLES} onChange={(v) => setStyle(v as ResponseStyle)} />
          </Field>
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="label mb-0">유저노트</div>
          <button className="btn-ghost" onClick={loadDemo}>데모 유저노트 불러오기</button>
        </div>
        <p className="text-xs text-ink-dim">
          유저노트는 자유롭게 작성하고 저장할 수 있습니다. 다만 AI가 실제 대화에 반영하는
          활성 유저노트 범위와 세계관 분석에는 루아 크레딧이 소모됩니다.
        </p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={14}
          className="input font-mono text-[12px]"
          placeholder="세계관, 정치 지형, 인물, 외교 관계, 사회 갈등 등 자유롭게 작성하세요. 길이 제한 없음."
        />
        <div className="card-soft p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <div className="text-ink-soft">활성 반영 범위</div>
            <div className="text-ink-dim">
              기본 {NOTE_FREE_LIMIT.toLocaleString()}자 무료 · {NOTE_EXTRA_BLOCK.toLocaleString()}자당 {NOTE_EXTRA_COST}C
            </div>
          </div>
          <input
            type="range"
            min={500}
            max={Math.max(NOTE_FREE_LIMIT, note.length || NOTE_FREE_LIMIT)}
            step={500}
            value={activeLimit}
            onChange={(e) => setActiveLimit(Number(e.target.value))}
            className="w-full accent-accent"
          />
          <div className="flex items-center justify-between text-xs">
            <div>활성 {activeLimit.toLocaleString()}자 / 전체 {note.length.toLocaleString()}자</div>
            <div>추가 비용 {formatCredits(noteCost)}/회</div>
          </div>
          <div className="text-[11px] text-ink-dim">
            기본 {NOTE_FREE_LIMIT.toLocaleString()}자까지는 무료로 활성 반영됩니다. 더 긴 유저노트를 AI가 반영하려면{" "}
            {NOTE_EXTRA_BLOCK.toLocaleString()}자당 {NOTE_EXTRA_COST}C가 추가로 필요합니다.
          </div>
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <div className="label mb-0">세계관 분석 깊이</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {DEPTHS.map((d) => (
            <button
              key={d}
              onClick={() => setDepth(d)}
              className={`card-soft p-3 text-left ${depth === d ? "border-accent text-ink" : "text-ink-soft hover:border-bg-hover"}`}
            >
              <div className="font-medium text-ink">{ANALYSIS_LABEL[d]}</div>
              <div className="text-xs text-ink-dim mt-1">예상 분석 비용 {formatCredits(ANALYSIS_COSTS[d])}</div>
            </button>
          ))}
        </div>
        <div className="text-xs text-ink-dim">
          예상 분석 비용 <span className="text-accent">{formatCredits(analysisCost)}</span> · 보유 {formatCredits(credits)}
        </div>
      </div>

      {info && (
        <div className="card p-3 text-sm text-info">{info}</div>
      )}

      <div className="flex flex-col md:flex-row gap-2">
        <button className="btn-outline flex-1" onClick={saveOnly} disabled={busy}>
          <Save className="w-4 h-4" /> 저장만 하기 (무료)
        </button>
        <button
          className="btn-outline flex-1"
          onClick={() => analyzeAndStart(false)}
          disabled={busy}
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          세계관 분석하기 · {formatCredits(analysisCost)}
        </button>
        <button
          className="btn-primary flex-1"
          onClick={() => analyzeAndStart(true)}
          disabled={busy}
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          시뮬레이션 시작 · {formatCredits(analysisCost)}
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label">{label}</div>
      {children}
    </div>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
}) {
  return (
    <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
