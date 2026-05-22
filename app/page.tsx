"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ensureInitialized, getSimulations } from "@/lib/store";
import type { Simulation } from "@/lib/types";
import {
  Crown,
  Swords,
  Wand2,
  CircleDot,
  HeartPulse,
  ChevronRight,
  ArrowRight,
  Plus,
  Sparkles,
  Brain,
  Database,
  Layers,
} from "lucide-react";
import { ChatbotCard } from "@/components/ChatbotCard";

const HOME_CHATBOTS = [
  {
    id: "nation",
    name: "국가 운영 시뮬 베타",
    desc: "대통령, 총리, 국왕, 지도자가 되어 AI와 국가를 운영하세요.",
    icon: <Crown className="w-5 h-5" />,
    available: true,
    href: "/new",
  },
  {
    id: "wuxia",
    name: "무협 시뮬",
    desc: "문파, 강호, 무공, 세력 다툼을 AI와 진행합니다.",
    icon: <Swords className="w-5 h-5" />,
    available: false,
  },
  {
    id: "fantasy",
    name: "판타지 시뮬",
    desc: "왕국, 마법, 용사, 전쟁이 있는 세계를 진행합니다.",
    icon: <Wand2 className="w-5 h-5" />,
    available: false,
  },
  {
    id: "soccer",
    name: "축구선수 시뮬",
    desc: "선수 커리어, 이적, 경기, 언론 반응을 시뮬레이션합니다.",
    icon: <CircleDot className="w-5 h-5" />,
    available: false,
  },
  {
    id: "life",
    name: "인생 시뮬",
    desc: "현실적인 선택과 결과를 AI와 이어갑니다.",
    icon: <HeartPulse className="w-5 h-5" />,
    available: false,
  },
];

const FEATURES = [
  {
    icon: <Sparkles className="w-4 h-4" />,
    title: "유저노트 기반",
    body: "원하는 세계관, 규칙, 인물, 상황을 적으면 AI가 그 설정을 바탕으로 대화합니다.",
  },
  {
    icon: <Brain className="w-4 h-4" />,
    title: "장기 기억",
    body: "사건 로그, 인물 관계, 세계 상태를 저장해 긴 시뮬레이션이 끊기지 않습니다.",
  },
  {
    icon: <Database className="w-4 h-4" />,
    title: "자동 DB",
    body: "AI가 대화 내용을 바탕으로 인물·조직·지역·사건을 자동 정리합니다.",
  },
  {
    icon: <Layers className="w-4 h-4" />,
    title: "확장되는 시뮬",
    body: "국가 운영 시뮬 베타 외에도 무협·판타지·스포츠·인생 시뮬이 준비 중입니다.",
  },
];

export default function HomePage() {
  const [sims, setSims] = useState<Simulation[]>([]);

  useEffect(() => {
    ensureInitialized();
    const refresh = () => setSims(getSimulations());
    refresh();
    window.addEventListener("simora:update", refresh);
    return () => window.removeEventListener("simora:update", refresh);
  }, []);

  const recent = sims
    .slice()
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12 space-y-12 md:space-y-16">
      {/* Hero */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-lime/10 border border-lime/30 text-lime text-[11px]">
            <Sparkles className="w-3 h-3" />
            AI 시뮬레이션 챗봇
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
            설정을 쓰고,
            <br />
            <span className="text-lime">AI</span>와 대화하세요.
          </h1>
          <p className="text-sm md:text-base text-ink-soft max-w-xl leading-relaxed">
            Simora는 유저노트, 사건 로그, 인물 기억, 세계 상태를 바탕으로 장기
            대화를 이어가는 AI 시뮬레이션 챗봇입니다. 현재는 국가 운영 시뮬 베타를 제공합니다.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link href="/new" className="btn-primary">
              국가 운영 시뮬 시작하기
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/chatbots" className="btn-outline">
              시뮬 챗봇 살펴보기
            </Link>
          </div>
          <p className="text-[11px] text-ink-dim pt-1">
            신규 가입 시 <span className="text-lime">2,000C</span> 무료 지급 · 구독 없음
          </p>
        </div>

        <div className="md:col-span-5">
          <div className="card-lg p-5 bg-gradient-to-br from-lime/8 via-bg-card to-bg-card border-lime/25">
            <div className="text-xs text-ink-soft inline-flex items-center gap-1.5 mb-1">
              <Crown className="w-3.5 h-3.5 text-lime" />
              현재 베타
            </div>
            <div className="font-semibold text-ink">국가 운영 시뮬</div>
            <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">
              대통령, 총리, 국왕, 독재자 등 다양한 지도자가 되어 정치·경제·외교·여론을
              AI와 함께 진행합니다.
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="badge">유저노트 기반</span>
              <span className="badge">장기 기억</span>
              <span className="badge">자동 사건 로그</span>
            </div>
            <Link href="/new" className="btn-primary w-full justify-center mt-4">
              <Plus className="w-4 h-4" />
              내 시뮬 만들기
            </Link>
          </div>
        </div>
      </section>

      {/* Continue chatting */}
      {recent.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">이어서 대화</h2>
            <Link
              href="/my"
              className="text-xs text-ink-dim hover:text-lime inline-flex items-center gap-0.5"
            >
              전체 보기 <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {recent.map((s) => (
              <Link
                key={s.id}
                href={`/sim/${s.id}`}
                className="card-lg p-4 hover:border-lime/40 transition-colors block"
              >
                <div className="flex items-center gap-3">
                  <div className="avatar bg-lime/15 border border-lime/30 text-lime">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-ink truncate">{s.title}</span>
                      <span className="badge-accent shrink-0">BETA</span>
                    </div>
                    <div className="text-[11px] text-ink-soft mt-0.5 truncate">
                      {s.leader_role} · {s.leader_name}
                    </div>
                  </div>
                </div>
                <div className="mt-3 text-[11px] text-ink-dim">
                  {s.country_name} · {s.current_date_label}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Chatbots */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">시뮬 챗봇</h2>
          <Link
            href="/chatbots"
            className="text-xs text-ink-dim hover:text-lime inline-flex items-center gap-0.5"
          >
            모두 보기 <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {HOME_CHATBOTS.map((c) => (
            <ChatbotCard
              key={c.id}
              name={c.name}
              desc={c.desc}
              icon={c.icon}
              available={c.available}
              href={c.href}
            />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Simora의 특징</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-4 space-y-2">
              <div className="w-8 h-8 rounded-md bg-lime/10 border border-lime/25 flex items-center justify-center text-lime">
                {f.icon}
              </div>
              <div className="font-medium text-ink">{f.title}</div>
              <p className="text-xs text-ink-soft leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center text-[11px] text-ink-dim pt-2">
        Simora by PeixeLua · 시뮬레이션상 결과만 출력되며 실제 정치 선동·범죄 조언과 무관합니다.
      </footer>
    </div>
  );
}
