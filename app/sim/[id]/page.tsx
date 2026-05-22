"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ensureInitialized, getSimulation, getWorld } from "@/lib/store";
import type { Simulation, WorldState } from "@/lib/types";
import { StatPanel } from "@/components/StatPanel";
import { SidePanels } from "@/components/SidePanels";
import { ChatBot } from "@/components/ChatBot";

export default function SimulationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [world, setWorld] = useState<WorldState | null>(null);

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
    window.addEventListener("statelua:update", refresh);
    return () => window.removeEventListener("statelua:update", refresh);
  }, [params.id, router]);

  if (!simulation || !world) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center text-ink-dim">
        시뮬레이션을 불러오는 중...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-4">
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-5.5rem)]">
        <aside className="col-span-12 lg:col-span-3 overflow-auto">
          <StatPanel simulation={simulation} world={world} />
        </aside>
        <section className="col-span-12 lg:col-span-6 card overflow-hidden">
          <ChatBot simulation={simulation} world={world} />
        </section>
        <aside className="col-span-12 lg:col-span-3 overflow-hidden">
          <SidePanels simId={simulation.id} />
        </aside>
      </div>
    </div>
  );
}
