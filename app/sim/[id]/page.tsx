"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ensureInitialized, getSimulation, getWorld } from "@/lib/store";
import type { Simulation, WorldState } from "@/lib/types";
import { ChatBot } from "@/components/ChatBot";
import { ChatHeader } from "@/components/ChatHeader";
import { Drawer } from "@/components/Drawer";
import { StatPanel } from "@/components/StatPanel";
import { SidePanels } from "@/components/SidePanels";
import { cn } from "@/lib/utils";

export default function SimulationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [world, setWorld] = useState<WorldState | null>(null);
  const [panelTab, setPanelTab] = useState<"stats" | "memory">("stats");
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    ensureInitialized();
    const refresh = () => {
      const s = getSimulation(params.id);
      const w = getWorld(params.id);
      if (!s || !w) {
        router.replace("/");
        return;
      }
      setSimulation(s);
      setWorld(w);
    };
    refresh();
    window.addEventListener("simora:update", refresh);
    return () => window.removeEventListener("simora:update", refresh);
  }, [params.id, router]);

  if (!simulation || !world) {
    return (
      <div className="py-20 text-center text-ink-dim text-sm">
        시뮬레이션을 불러오는 중...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] md:h-[calc(100vh-32px)] relative overflow-hidden">
      <ChatHeader simulation={simulation} onOpenPanel={() => setPanelOpen(true)} />
      <div className="flex-1 min-h-0">
        <ChatBot simulation={simulation} world={world} />
      </div>

      <Drawer
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="시뮬 상태 · 기억"
      >
        <div className="flex gap-1 mb-3">
          <button
            className={cn(
              "px-3 py-1.5 rounded-pill text-xs",
              panelTab === "stats"
                ? "bg-lime/15 border border-lime/40 text-lime"
                : "bg-bg-soft border border-bg-border text-ink-soft"
            )}
            onClick={() => setPanelTab("stats")}
          >
            국가 상태
          </button>
          <button
            className={cn(
              "px-3 py-1.5 rounded-pill text-xs",
              panelTab === "memory"
                ? "bg-lime/15 border border-lime/40 text-lime"
                : "bg-bg-soft border border-bg-border text-ink-soft"
            )}
            onClick={() => setPanelTab("memory")}
          >
            기억 / 유저노트
          </button>
        </div>

        {panelTab === "stats" && (
          <StatPanel simulation={simulation} world={world} />
        )}
        {panelTab === "memory" && <SidePanels simId={simulation.id} />}
      </Drawer>
    </div>
  );
}
