"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  appendMessage,
  applyStatChanges,
  addEvent,
  getCharacters,
  getCredits,
  getDiplomacy,
  getEvents,
  getFactions,
  getMessages,
  getNote,
  getRegions,
  getSettings,
  getSimulation,
  getWorld,
  spendCredits,
} from "@/lib/store";
import type {
  AIResult,
  ChatMessage,
  ChatMode,
  OutputLength,
  Simulation,
  UserNote,
  WorldState,
} from "@/lib/types";
import { ModeBar } from "./ModeBar";
import { Markdown } from "./Markdown";
import { Send, Loader2, AlertCircle } from "lucide-react";
import { uid, nowIso, formatCredits } from "@/lib/utils";
import {
  buildSystemPrompt,
  buildWorldContext,
} from "@/lib/ai/prompt";
import {
  calculateCost,
  activeNoteCost,
  MODE_LABEL,
  OUTPUT_LABEL,
} from "@/lib/credits";

export function ChatBot({
  simulation,
  world,
}: {
  simulation: Simulation;
  world: WorldState;
}) {
  const settings = getSettings();
  const [mode, setMode] = useState<ChatMode>(settings.default_mode);
  const [output, setOutput] = useState<OutputLength>(settings.default_output);
  const [credits, setCredits] = useState<number>(getCredits());
  const [messages, setMessages] = useState<ChatMessage[]>(getMessages(simulation.id));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => {
      setCredits(getCredits());
      setMessages(getMessages(simulation.id));
    };
    window.addEventListener("simora:update", refresh);
    return () => window.removeEventListener("simora:update", refresh);
  }, [simulation.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length, busy]);

  const note = getNote(simulation.id) as UserNote | undefined;
  const baseCost = calculateCost(mode, output);
  const noteCost = note ? activeNoteCost(note.active_character_limit) : 0;
  const totalCost = baseCost + noteCost;

  const canSend = useMemo(
    () => !busy && text.trim().length > 0 && credits >= totalCost,
    [busy, text, credits, totalCost]
  );

  async function send() {
    if (!canSend || !note) return;
    setError(null);
    const userMsg: ChatMessage = {
      id: uid("m"),
      simulation_id: simulation.id,
      role: "user",
      content: text.trim(),
      mode,
      output_length: output,
      credit_cost: 0,
      created_at: nowIso(),
    };
    if (!spendCredits(totalCost, `${MODE_LABEL[mode]} · ${OUTPUT_LABEL[output]} 대화`)) {
      setError("크레딧이 부족합니다. /credits 페이지에서 충전하세요.");
      return;
    }
    appendMessage(userMsg);
    setText("");
    setBusy(true);

    try {
      const w = getWorld(simulation.id)!;
      const activeNote = note.raw_text.slice(0, note.active_character_limit);
      const recentEvents = getEvents(simulation.id).slice(0, 6).map((e) => ({
        date_label: e.date_label,
        title: e.title,
        importance: e.importance,
      }));
      const topCharacters = getCharacters(simulation.id)
        .sort((a, b) => b.influence - a.influence)
        .slice(0, 8)
        .map((c) => ({ name: c.name, role: c.role, faction: c.faction }));
      const topFactions = getFactions(simulation.id)
        .sort((a, b) => b.influence - a.influence)
        .slice(0, 6)
        .map((f) => ({
          name: f.name,
          type: f.type,
          influence: f.influence,
          relationship_to_player: f.relationship_to_player,
        }));
      const topRegions = getRegions(simulation.id)
        .slice(0, 6)
        .map((r) => ({ name: r.name, status: r.status }));
      const topDiplomacy = getDiplomacy(simulation.id)
        .slice(0, 6)
        .map((d) => ({
          target_name: d.target_name,
          status: d.status,
          relation_score: d.relation_score,
        }));

      const systemPrompt = buildSystemPrompt(simulation);
      const worldContext = buildWorldContext(
        w,
        note,
        activeNote,
        recentEvents,
        topCharacters,
        topFactions,
        topRegions,
        topDiplomacy
      );

      const history = getMessages(simulation.id)
        .filter((m) => m.role !== "system")
        .slice(-10)
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          output,
          systemPrompt,
          worldContext,
          history,
          userMessage: userMsg.content,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const result = (await res.json()) as AIResult;

      const aiMsg: ChatMessage = {
        id: uid("m"),
        simulation_id: simulation.id,
        role: "assistant",
        content: result.visible_reply,
        mode,
        output_length: output,
        credit_cost: totalCost,
        created_at: nowIso(),
      };
      appendMessage(aiMsg);

      // memory_patch 자동 적용
      if (getSettings().auto_db_update) {
        if (result.memory_patch.stat_changes.length) {
          applyStatChanges(simulation.id, result.memory_patch.stat_changes);
        }
      }
      if (getSettings().auto_event_log) {
        for (const ev of result.memory_patch.new_events) {
          addEvent({
            simulation_id: simulation.id,
            date_label: simulation.current_date_label,
            title: ev.title,
            content: ev.content,
            importance: ev.importance,
            tags: ev.tags,
          });
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했습니다.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-4">
        {messages.map((m) => (
          <MessageBubble key={m.id} msg={m} />
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-ink-dim text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            AI가 시뮬레이션 응답을 작성 중입니다...
          </div>
        )}
      </div>
      <div className="border-t border-bg-border p-3 space-y-2 bg-bg-soft/40">
        <ModeBar
          mode={mode}
          output={output}
          onMode={setMode}
          onOutput={setOutput}
          balance={credits}
        />
        {noteCost > 0 && (
          <div className="text-[11px] text-ink-dim">
            활성 유저노트 추가 반영 비용 +{formatCredits(noteCost)} 자동 포함 → 총 {formatCredits(totalCost)}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 text-xs text-danger bg-danger/10 border border-danger/30 rounded-md p-2">
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
          </div>
        )}
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="AI에게 지시하거나, 질문하거나, 상황을 진행해보세요. (Ctrl/⌘+Enter 전송)"
            className="input flex-1 min-h-[80px] resize-y"
            disabled={busy}
          />
          <button
            className="btn-primary self-stretch min-w-[180px] flex flex-col items-center justify-center"
            onClick={send}
            disabled={!canSend}
          >
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              {formatCredits(totalCost)} 사용하고 보내기
            </div>
            <div className="text-[10px] opacity-75 mt-0.5">
              {MODE_LABEL[mode]} · {OUTPUT_LABEL[output]}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] bg-accent/10 border border-accent/30 rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-ink whitespace-pre-wrap">
          {msg.content}
          <div className="text-[10px] text-ink-dim mt-1">
            {msg.mode && `${MODE_LABEL[msg.mode]} · `}
            {msg.output_length && OUTPUT_LABEL[msg.output_length]}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex justify-start">
      <div className="max-w-[92%] card px-4 py-3 rounded-2xl rounded-tl-sm">
        <Markdown text={msg.content} />
        {msg.credit_cost > 0 && (
          <div className="text-[10px] text-ink-dim mt-2 pt-2 border-t border-bg-border">
            소모 {formatCredits(msg.credit_cost)}
            {msg.mode && ` · ${MODE_LABEL[msg.mode]}`}
            {msg.output_length && ` · ${OUTPUT_LABEL[msg.output_length]}`}
          </div>
        )}
      </div>
    </div>
  );
}
