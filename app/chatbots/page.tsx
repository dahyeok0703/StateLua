"use client";

import Link from "next/link";
import {
  Crown,
  Swords,
  Wand2,
  CircleDot,
  HeartPulse,
  Building2,
  Hourglass,
  Compass,
} from "lucide-react";
import type { ReactNode } from "react";

type Chatbot = {
  id: string;
  name: string;
  icon: ReactNode;
  desc: string;
  status: "beta" | "coming";
  href?: string;
};

const CHATBOTS: Chatbot[] = [
  {
    id: "nation",
    name: "국가 운영 시뮬",
    icon: <Crown className="w-5 h-5" />,
    desc: "대통령·총리·국왕·독재자 등으로 국가를 운영합니다. 정치, 경제, 외교, 군사, 여론을 AI가 시뮬레이션합니다.",
    status: "beta",
    href: "/new",
  },
  {
    id: "wuxia",
    name: "무협 시뮬",
    icon: <Swords className="w-5 h-5" />,
    desc: "강호의 문파, 무공, 인연을 따라 흐르는 무협 세계관 챗봇. (개발 예정)",
    status: "coming",
  },
  {
    id: "fantasy",
    name: "판타지 시뮬",
    icon: <Wand2 className="w-5 h-5" />,
    desc: "왕국, 모험가, 신화 생물이 등장하는 판타지 챗봇. (개발 예정)",
    status: "coming",
  },
  {
    id: "soccer",
    name: "축구선수 시뮬",
    icon: <CircleDot className="w-5 h-5" />,
    desc: "유스 선수에서 월드클래스까지, 한 선수의 커리어를 따라가는 챗봇. (개발 예정)",
    status: "coming",
  },
  {
    id: "life",
    name: "인생 시뮬",
    icon: <HeartPulse className="w-5 h-5" />,
    desc: "한 인물의 일생을 따라가는 인생 시뮬레이션 챗봇. (개발 예정)",
    status: "coming",
  },
  {
    id: "company",
    name: "기업 운영 시뮬",
    icon: <Building2 className="w-5 h-5" />,
    desc: "스타트업에서 대기업까지, 기업을 키우고 경영하는 챗봇. (개발 예정)",
    status: "coming",
  },
  {
    id: "alt-history",
    name: "대체역사 시뮬",
    icon: <Hourglass className="w-5 h-5" />,
    desc: "역사의 한 분기점을 바꾸면 어떻게 됐을지 시뮬레이션하는 챗봇. (개발 예정)",
    status: "coming",
  },
  {
    id: "free",
    name: "자유 시뮬",
    icon: <Compass className="w-5 h-5" />,
    desc: "장르 제약 없이 유저노트만으로 세계관을 만들어 진행하는 챗봇. (개발 예정)",
    status: "coming",
  },
];

export default function ChatbotsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">시뮬 챗봇</h1>
        <p className="text-sm text-ink-soft mt-1">
          Simora에서 제공하는 AI 시뮬레이션 챗봇 목록입니다. 현재는 첫 번째 베타로
          국가 운영 시뮬을 제공합니다.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {CHATBOTS.map((c) => {
          const card = (
            <div
              className={`card p-4 h-full flex flex-col ${
                c.status === "beta" ? "hover:border-accent/40" : "opacity-70"
              } transition-colors`}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-md bg-accent/10 border border-accent/30 flex items-center justify-center text-accent">
                  {c.icon}
                </div>
                {c.status === "beta" ? (
                  <span className="badge-accent">BETA</span>
                ) : (
                  <span className="badge">Coming Soon</span>
                )}
              </div>
              <div className="mt-3 font-semibold text-ink">{c.name}</div>
              <div className="mt-1 text-xs text-ink-soft leading-relaxed flex-1">
                {c.desc}
              </div>
              {c.status === "beta" && (
                <div className="mt-4 btn-primary w-full">시작하기 →</div>
              )}
              {c.status === "coming" && (
                <div className="mt-4 btn-outline w-full pointer-events-none">
                  곧 공개
                </div>
              )}
            </div>
          );
          return c.href ? (
            <Link key={c.id} href={c.href}>
              {card}
            </Link>
          ) : (
            <div key={c.id}>{card}</div>
          );
        })}
      </div>
    </div>
  );
}
