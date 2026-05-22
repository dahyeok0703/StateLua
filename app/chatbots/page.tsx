"use client";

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
import { ChatbotCard } from "@/components/ChatbotCard";

const CHATBOTS = [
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
  {
    id: "company",
    name: "기업 운영 시뮬",
    desc: "스타트업에서 대기업까지, 기업을 키우고 경영합니다.",
    icon: <Building2 className="w-5 h-5" />,
    available: false,
  },
  {
    id: "alt-history",
    name: "대체역사 시뮬",
    desc: "역사의 한 분기점을 바꾸면 어떻게 됐을지 시뮬레이션합니다.",
    icon: <Hourglass className="w-5 h-5" />,
    available: false,
  },
  {
    id: "free",
    name: "자유 시뮬",
    desc: "장르 제약 없이 유저노트만으로 세계관을 진행합니다.",
    icon: <Compass className="w-5 h-5" />,
    available: false,
  },
];

export default function ChatbotsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-10 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">시뮬 챗봇 탐색</h1>
        <p className="text-sm text-ink-soft">
          Simora에서 제공하는 AI 시뮬레이션 챗봇 목록입니다. 현재는 국가 운영 시뮬
          베타를 제공합니다.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {CHATBOTS.map((c) => (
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
    </div>
  );
}
