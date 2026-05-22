"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ensureInitialized, getSimulations } from "@/lib/store";
import type { Simulation } from "@/lib/types";
import { Crown, Plus } from "lucide-react";

export default function MySimulationsPage() {
  const [sims, setSims] = useState<Simulation[]>([]);

  useEffect(() => {
    ensureInitialized();
    const refresh = () => setSims(getSimulations());
    refresh();
    window.addEventListener("simora:update", refresh);
    return () => window.removeEventListener("simora:update", refresh);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">내 시뮬레이션</h1>
          <p className="text-sm text-ink-soft mt-1">
            저장된 시뮬레이션 챗봇 목록입니다. 새 시뮬레이션을 만들거나 기존 챗봇을 이어서 진행하세요.
          </p>
        </div>
        <Link href="/new" className="btn-primary">
          <Plus className="w-4 h-4" />
          새 시뮬레이션
        </Link>
      </header>

      {sims.length === 0 ? (
        <div className="card p-10 text-center text-ink-dim">
          아직 만든 시뮬레이션이 없습니다.
          <div className="mt-3">
            <Link href="/new" className="btn-outline">새 시뮬레이션 만들기</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sims
            .slice()
            .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
            .map((s) => (
              <Link
                key={s.id}
                href={`/sim/${s.id}`}
                className="card p-4 hover:border-accent/40 transition-colors block"
              >
                <div className="flex items-center justify-between">
                  <span className="badge-accent">국가 운영 베타</span>
                  <span className="text-[10px] text-ink-dim">
                    {new Date(s.updated_at).toLocaleDateString("ko-KR")}
                  </span>
                </div>
                <div className="mt-3 font-semibold text-ink">{s.title}</div>
                <div className="mt-1 text-xs text-ink-soft flex items-center gap-1">
                  <Crown className="w-3 h-3 text-accent" />
                  {s.leader_role} · {s.leader_name}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  <span className="badge">{s.genre}</span>
                  <span className="badge">{s.realism_level}</span>
                </div>
                <div className="mt-3 text-xs text-ink-dim">
                  {s.country_name} · {s.current_date_label}
                </div>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
