"use client";

import type { Simulation, WorldState } from "@/lib/types";
import { StatBar } from "./StatBar";
import { AlertTriangle, Crown, Flag, CalendarDays } from "lucide-react";

export function StatPanel({
  simulation,
  world,
}: {
  simulation: Simulation;
  world: WorldState;
}) {
  return (
    <div className="space-y-3">
      <div className="card p-4">
        <div className="text-xs text-ink-dim">시뮬레이션</div>
        <div className="text-base font-semibold text-ink mt-0.5">{simulation.title}</div>
        <div className="mt-2 space-y-1.5 text-xs">
          <div className="flex items-center gap-2 text-ink-soft">
            <CalendarDays className="w-3.5 h-3.5" />
            {simulation.current_date_label}
          </div>
          <div className="flex items-center gap-2 text-ink-soft">
            <Flag className="w-3.5 h-3.5" />
            {simulation.country_name}
          </div>
          <div className="flex items-center gap-2 text-ink-soft">
            <Crown className="w-3.5 h-3.5 text-accent" />
            {simulation.leader_role} · {simulation.leader_name}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          <span className="badge">{simulation.genre}</span>
          <span className="badge">{simulation.realism_level}</span>
          <span className="badge">{simulation.response_style}</span>
        </div>
      </div>

      <div className="card p-4 space-y-2.5">
        <div className="text-xs text-ink-dim mb-1">국가 상태 지표</div>
        <StatBar label="지지율" value={world.stats.지지율} />
        <StatBar label="재정 안정도" value={world.stats.재정안정도} />
        <StatBar label="경제 안정도" value={world.stats.경제안정도} />
        <StatBar label="치안" value={world.stats.치안} />
        <StatBar label="군사 대비" value={world.stats.군사대비} />
        <StatBar label="외교 긴장도" value={world.stats.외교긴장도} tone={world.stats.외교긴장도 > 60 ? "warn" : undefined} />
        <StatBar label="사회 갈등" value={world.stats.사회갈등} tone={world.stats.사회갈등 > 60 ? "warn" : undefined} />
        <StatBar label="행정 효율" value={world.stats.행정효율} />
        <StatBar label="국제 신뢰도" value={world.stats.국제신뢰도} />
        <StatBar label="위기 지수" value={world.stats.위기지수} tone={world.stats.위기지수 > 60 ? "danger" : undefined} />
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-2 text-xs text-ink-dim mb-2">
          <AlertTriangle className="w-3.5 h-3.5 text-warn" />
          주요 위기
        </div>
        {world.major_crises.length === 0 ? (
          <div className="text-xs text-ink-dim">현재 추적되는 위기 없음</div>
        ) : (
          <ul className="space-y-1">
            {world.major_crises.map((c, i) => (
              <li key={i} className="text-xs text-ink-soft flex gap-1.5">
                <span className="text-warn">•</span>
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
