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
    <div className="mx-auto max-w-7xl w-full px-4 py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[calc(100vh-5.5rem)]">
        {/* Chat */}
        <section className="lg:col-span-8 card-lg overflow-hidden flex flex-col">
          <ChatHeader simulation={simulation} onOpenPanel={() => setPanelOpen(true)} />
          <div className="flex-1 min-h-0">
            <ChatBot simulation={simulation} world={world} />
          </div>
        </section>

        {/* Inline sidebar on desktop */}
        <aside className="hidden lg:flex lg:col-span-4 flex-col gap-3 overflow-hidden">
          <div className="overflow-y-auto pr-1">
            <SidebarTabs
              tab={panelTab}
              onChange={setPanelTab}
              simulation={simulation}
              world={world}
            />
          </div>
        </aside>
      </div>

      {/* Mobile drawer */}
      <Drawer
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="시뮬 상태 · 기억"
      >
        <SidebarTabs
          tab={panelTab}
          onChange={setPanelTab}
          simulation={simulation}
          world={world}
          condensed
        />
      </Drawer>
    </div>
  );
}

function SidebarTabs({
  tab,
  onChange,
  simulation,
  world,
  condensed = false,
}: {
  tab: "stats" | "memory";
  onChange: (t: "stats" | "memory") => void;
  simulation: Simulation;
  world: WorldState;
  condensed?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        <button
          className={cn(
            "px-3 py-1.5 rounded-md text-xs border transition-colors",
            tab === "stats"
              ? "bg-lime/10 border-lime/40 text-lime"
              : "bg-bg-soft border-bg-border text-ink-soft hover:text-ink"
          )}
          onClick={() => onChange("stats")}
        >
          국가 상태
        </button>
        <button
          className={cn(
            "px-3 py-1.5 rounded-md text-xs border transition-colors",
            tab === "memory"
              ? "bg-lime/10 border-lime/40 text-lime"
              : "bg-bg-soft border-bg-border text-ink-soft hover:text-ink"
          )}
          onClick={() => onChange("memory")}
        >
          기억 / 유저노트
        </button>
      </div>
      {tab === "stats" && <StatPanel simulation={simulation} world={world} />}
      {tab === "memory" && (
        <div className={condensed ? "" : "h-[calc(100vh-13rem)]"}>
          <SidePanels simId={simulation.id} />
        </div>
      )}
    </div>
  );
}
