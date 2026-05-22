"use client";

import Link from "next/link";
import {
  ArrowRight,
  Database,
  Scroll,
  Brain,
  Coins,
  Sparkles,
  Layers,
  MessageSquare,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ensureInitialized, getSimulations } from "@/lib/store";

export default function LandingPage() {
  const [demoId, setDemoId] = useState<string | null>(null);

  useEffect(() => {
    ensureInitialized();
    const sims = getSimulations();
    if (sims.length > 0) setDemoId(sims[0].id);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
      <section className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent text-xs">
          <Sparkles className="w-3.5 h-3.5" />
          Simora — AI 시뮬레이션 챗봇 플랫폼
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
          당신이 만든 설정으로
          <br />
          <span className="text-accent">AI 챗봇</span>이 움직입니다.
        </h1>
        <p className="text-ink-soft md:text-lg max-w-2xl mx-auto leading-relaxed">
          Simora는 유저노트, 사건 로그, 인물 기억, 세계 상태를 바탕으로 장기 대화를
          이어가는 AI 시뮬레이션 챗봇 플랫폼입니다. 현재는 첫 번째 베타 모드로{" "}
          <span className="text-ink">국가 운영 시뮬 챗봇</span>을 제공합니다.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/new" className="btn-primary text-base px-5 py-2.5">
            국가 운영 시뮬 시작하기
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href={demoId ? `/sim/${demoId}` : "/new"}
            className="btn-outline text-base px-5 py-2.5"
          >
            데모 챗봇 체험하기
          </Link>
          <Link href="/new" className="btn-ghost text-base px-5 py-2.5">
            내 시뮬레이션 만들기
          </Link>
        </div>
        <div className="text-xs text-ink-dim pt-2">
          신규 가입 시 <span className="text-accent">2,000C</span> 무료 지급 · 구독 없음 · 결제는 데모 모드 (Mock)
        </div>
      </section>

      <section className="mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        <FeatureCard
          icon={<Scroll className="w-5 h-5" />}
          title="유저노트 기반 챗봇"
          body="원하는 세계관, 규칙, 인물, 상황을 유저노트에 적으면 AI가 그 설정을 바탕으로 대화를 이어갑니다."
        />
        <FeatureCard
          icon={<Brain className="w-5 h-5" />}
          title="장기 기억"
          body="사건 로그, 인물 관계, 세계 상태를 저장해 긴 시뮬레이션 대화가 끊기지 않도록 설계합니다."
        />
        <FeatureCard
          icon={<Database className="w-5 h-5" />}
          title="AI 자동 DB"
          body="AI가 유저노트와 대화 내용을 바탕으로 인물, 조직, 지역, 사건을 자동 정리합니다."
        />
        <FeatureCard
          icon={<Layers className="w-5 h-5" />}
          title="다양한 시뮬레이션 확장"
          body="현재는 국가 운영 시뮬 베타를 제공하며, 이후 무협, 판타지, 스포츠, 인생 시뮬 등으로 확장할 수 있습니다."
        />
        <FeatureCard
          icon={<Coins className="w-5 h-5" />}
          title="크레딧 기반 사용"
          body="구독제 없이 필요한 만큼 루아 크레딧을 사용합니다. 대화 모드와 출력량에 따라 소모량이 달라집니다."
        />
      </section>

      <section className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-6 md:p-8">
          <div className="flex items-center gap-2 text-accent text-xs mb-3">
            <MessageSquare className="w-4 h-4" />
            CHAT-FIRST
          </div>
          <h2 className="text-xl font-semibold mb-2">챗봇과 대화하듯 진행하는 장기 기억형 시뮬레이션</h2>
          <p className="text-ink-soft text-sm leading-relaxed">
            Simora는 “다음” 버튼을 누르는 게임이 아닙니다. 메신저처럼 AI와 자유롭게
            대화하며 세계관을 진행합니다. AI는 당신이 적은 설정과 지금까지 일어난
            사건을 기억하면서 다음 응답을 만듭니다.
          </p>
        </div>
        <div className="card p-6 md:p-8">
          <div className="flex items-center gap-2 text-info text-xs mb-3">
            <Layers className="w-4 h-4" />
            ROADMAP
          </div>
          <h2 className="text-xl font-semibold mb-2">앞으로 추가될 시뮬 챗봇</h2>
          <div className="flex flex-wrap gap-1.5">
            <span className="badge-accent">국가 운영 시뮬 · BETA</span>
            <span className="badge">무협 시뮬 · Coming Soon</span>
            <span className="badge">판타지 시뮬 · Coming Soon</span>
            <span className="badge">축구선수 시뮬 · Coming Soon</span>
            <span className="badge">인생 시뮬 · Coming Soon</span>
            <span className="badge">기업 운영 시뮬 · Coming Soon</span>
            <span className="badge">대체역사 시뮬 · Coming Soon</span>
            <span className="badge">자유 시뮬 · Coming Soon</span>
          </div>
          <div className="mt-4">
            <Link href="/chatbots" className="text-accent text-sm hover:underline">
              시뮬 챗봇 목록 보기 →
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-10 text-center text-xs text-ink-dim">
        Simora by PeixeLua · 시뮬레이션상 결과만 출력되며 실제 정치 선동·범죄 조언과 무관합니다.
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="card p-4 space-y-2 hover:border-accent/40 transition-colors">
      <div className="w-9 h-9 rounded-md bg-accent/10 border border-accent/30 flex items-center justify-center text-accent">
        {icon}
      </div>
      <div className="font-semibold text-ink">{title}</div>
      <div className="text-xs text-ink-soft leading-relaxed">{body}</div>
    </div>
  );
}
