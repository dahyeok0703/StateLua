"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ensureInitialized, getSimulations } from "@/lib/store";
import type { Simulation } from "@/lib/types";
import { Crown, Plus, ChevronRight, MessageCircle } from "lucide-react";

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
    <div className="px-5 pt-3 pb-6 space-y-4">
      <header className="flex items-end justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold">채팅</h1>
          <p className="text-xs text-ink-soft mt-0.5">
            내가 만든 시뮬 챗봇을 이어서 진행하세요.
          </p>
        </div>
        <Link href="/new" className="btn-primary text-xs px-3 py-2">
          <Plus className="w-3.5 h-3.5" />
          새로 만들기
        </Link>
      </header>

      {sorted.length === 0 ? (
        <div className="card-lg p-8 text-center space-y-3">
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
        <div className="space-y-2">
          {sorted.map((s) => (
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
                  {s.leader_role} · {s.leader_name} · {s.country_name}
                </div>
                <div className="text-[10px] text-ink-dim mt-0.5">
                  최근 업데이트 {new Date(s.updated_at).toLocaleString("ko-KR")}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-ink-dim shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
