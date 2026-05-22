"use client";

import Link from "next/link";
import {
  ArrowRight,
  Database,
  Scroll,
  Globe2,
  Coins,
  Sparkles,
  Brain,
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
          유저노트 기반 AI 국가 운영 시뮬레이션 챗봇
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
          당신이 작성한 세계관이
          <br />
          곧 <span className="text-accent">국가 운영 시뮬레이션</span>이 됩니다.
        </h1>
        <p className="text-ink-soft md:text-lg max-w-2xl mx-auto">
          긴 유저노트, AI 자동 DB, 사건 로그, 인물/조직 기억을 기반으로 장기 국가 운영
          대화를 이어가는 AI 시뮬레이션 챗봇.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link href="/new" className="btn-primary text-base px-5 py-2.5">
            새 시뮬레이션 만들기
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href={demoId ? `/sim/${demoId}` : "/new"}
            className="btn-outline text-base px-5 py-2.5"
          >
            데모 체험하기
          </Link>
        </div>
        <div className="text-xs text-ink-dim pt-2">
          신규 가입 시 <span className="text-accent">2,000C</span> 무료 지급 · 결제는 데모 모드 (Mock)
        </div>
      </section>

      <section className="mt-16 md:mt-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        <FeatureCard
          icon={<Scroll className="w-5 h-5" />}
          title="긴 유저노트 기반"
          body="수만 자의 세계관을 작성해도 자유롭게 저장. AI가 반영할 활성 범위만 크레딧으로 조절합니다."
        />
        <FeatureCard
          icon={<Database className="w-5 h-5" />}
          title="AI 자동 세계관 DB"
          body="유저노트를 분석해 인물·조직·지역·외교관계를 구조화된 DB로 추출합니다."
        />
        <FeatureCard
          icon={<Brain className="w-5 h-5" />}
          title="장기 사건 로그 기억"
          body="대화 중 발생한 사건을 자동 기록. 이후 AI가 일관되게 후속 결과를 만들어냅니다."
        />
        <FeatureCard
          icon={<Globe2 className="w-5 h-5" />}
          title="정치·경제·외교·군사"
          body="여론, 의회, 시장, 동맹국까지 다층 반응을 보고서 형식으로 시뮬레이션합니다."
        />
        <FeatureCard
          icon={<Coins className="w-5 h-5" />}
          title="크레딧 기반 과금"
          body="구독제 없음. 대화 모드와 출력량에 따라 루아 크레딧이 차감됩니다."
        />
      </section>

      <section className="mt-20 card p-6 md:p-8">
        <h2 className="text-xl font-semibold mb-2">StateLua는 턴제 게임이 아닙니다.</h2>
        <p className="text-ink-soft text-sm leading-relaxed">
          이 서비스는 “다음 턴” 버튼을 누르는 게임이 아닙니다. AI 챗봇과 자유롭게 대화하며
          대통령·총리·국왕·황제·독재자·반군 지도자·도시국가 지도자 등 다양한 역할로 국가를
          운영하는 <span className="text-accent">시뮬레이션 대화</span>입니다. 모든 결과는
          시뮬레이션상 가상의 결과이며, 실제 정치 선동·범죄 조언과는 무관합니다.
        </p>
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
