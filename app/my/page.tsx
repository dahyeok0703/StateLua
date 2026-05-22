"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ensureInitialized, getSimulations } from "@/lib/store";
import type { Simulation } from "@/lib/types";
import { Crown, Plus, MessageCircle } from "lucide-react";

export default function MySimulationsPage() {
  const [sims, setSims] = useState<Simulation[]>([]);

  useEffect(() => {
    ensureInitialized();
    const refresh = () => setSims(getSimulations());
    refresh();
    window.addEventListener("simora:update", refresh);
    return () => window.removeEventListener("simora:update", refresh);
  }, []);

  const sorted = sims.slice().sort((a, b) => b.updated_at.localeCompare(a.updated_at));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-10 space-y-6">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">내 채팅</h1>
          <p className="text-sm text-ink-soft mt-1">
            내가 만든 시뮬 챗봇을 이어서 진행하세요.
          </p>
        </div>
        <Link href="/new" className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          새 시뮬레이션
        </Link>
      </header>

      {sorted.length === 0 ? (
        <div className="card-lg p-10 text-center space-y-3">
          <div className="avatar bg-bg-soft text-ink-dim mx-auto">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div className="text-sm text-ink-soft">
            아직 진행 중인 시뮬 챗봇이 없습니다.
          </div>
          <Link href="/new" className="btn-primary inline-flex">
            첫 시뮬 챗봇 만들기
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sorted.map((s) => (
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
              <div className="mt-3 flex flex-wrap gap-1">
                <span className="badge">{s.genre}</span>
                <span className="badge">{s.realism_level}</span>
              </div>
              <div className="mt-2 text-[11px] text-ink-dim">
                {s.country_name} · {s.current_date_label}
              </div>
              <div className="mt-1 text-[10px] text-ink-dim">
                최근 업데이트 {new Date(s.updated_at).toLocaleString("ko-KR")}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
