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
  Sparkles,
  Plus,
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
    <div className="px-5 pt-3 pb-6 space-y-7">
      {/* Hero */}
      <section className="space-y-2 pt-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill bg-lime/10 border border-lime/30 text-lime text-[11px]">
          <Sparkles className="w-3 h-3" />
          AI 시뮬레이션 챗봇
        </div>
        <h1 className="text-2xl font-bold tracking-tight leading-tight">
          설정을 쓰고,
          <br />
          <span className="text-lime">AI</span>와 대화하세요.
        </h1>
        <p className="text-sm text-ink-soft">
          Simora는 유저노트를 기억하며 이어지는 AI 시뮬레이션 챗봇 앱입니다.
        </p>
      </section>

      {/* Continue chatting */}
      {recent.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-ink">이어서 대화</h2>
            <Link href="/my" className="text-[11px] text-ink-dim hover:text-lime inline-flex items-center gap-0.5">
              전체 <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {recent.map((s) => (
              <Link
                key={s.id}
                href={`/sim/${s.id}`}
                className="card-lg p-3.5 flex items-center gap-3 hover:border-lime/40 hover:-translate-y-0.5 active:scale-[0.99] transition-all"
              >
                <div className="avatar bg-lime/15 border border-lime/40 text-lime">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="font-semibold text-ink truncate">{s.title}</span>
                    <span className="badge-accent shrink-0">BETA</span>
                  </div>
                  <div className="text-[11px] text-ink-soft mt-0.5 truncate">
                    {s.leader_role} · {s.leader_name} · {s.current_date_label}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-ink-dim" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Chatbot list */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-ink">시뮬 챗봇</h2>
          <Link
            href="/chatbots"
            className="text-[11px] text-ink-dim hover:text-lime inline-flex items-center gap-0.5"
          >
            모두 보기 <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="space-y-2">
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

      {/* Quick create */}
      <Link
        href="/new"
        className="btn-primary w-full justify-center text-base py-3"
      >
        <Plus className="w-4 h-4" />
        내 시뮬레이션 만들기
      </Link>

      <p className="text-[10px] text-ink-dim text-center">
        Simora by PeixeLua · 시뮬레이션상 결과만 출력됩니다.
      </p>
    </div>
  );
}
