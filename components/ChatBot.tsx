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
import { Markdown } from "./Markdown";
import { ChatInputBar } from "./ChatInputBar";
import { Crown, AlertCircle, Loader2 } from "lucide-react";
import { uid, nowIso, formatCredits } from "@/lib/utils";
import { buildSystemPrompt, buildWorldContext } from "@/lib/ai/prompt";
import {
  calculateCost,
  activeNoteCost,
  MODE_LABEL,
  OUTPUT_LABEL,
} from "@/lib/credits";

export function ChatBot({
  simulation,
}: {
  simulation: Simulation;
  world?: WorldState;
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
      setError("크레딧이 부족합니다. 크레딧 탭에서 충전하세요.");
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

      if (getSettings().auto_db_update && result.memory_patch.stat_changes.length) {
        applyStatChanges(simulation.id, result.memory_patch.stat_changes);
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
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
      >
        {messages.map((m) => (
          <MessageBubble key={m.id} msg={m} />
        ))}
        {busy && (
          <div className="flex items-start gap-2 msg-in">
            <div className="avatar bg-lime/10 border border-lime/30 text-lime !w-7 !h-7">
              <Crown className="w-3.5 h-3.5" />
            </div>
            <div className="bg-bg-card border border-bg-border rounded-2xl rounded-tl-md px-3.5 py-2.5 text-xs text-ink-soft inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-lime" />
              AI가 응답을 작성 중...
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mx-3 mb-2 flex items-center gap-2 text-xs text-danger bg-danger/10 border border-danger/30 rounded-2xl px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </div>
      )}

      <ChatInputBar
        text={text}
        onText={setText}
        onSend={send}
        canSend={canSend}
        busy={busy}
        mode={mode}
        output={output}
        onMode={setMode}
        onOutput={setOutput}
        credits={credits}
        totalCost={totalCost}
        noteCost={noteCost}
      />
    </div>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end msg-in">
        <div className="max-w-[82%] bg-lime/10 border border-lime/30 rounded-2xl rounded-tr-md px-3.5 py-2.5 text-sm text-ink whitespace-pre-wrap">
          {msg.content}
          {(msg.mode || msg.output_length) && (
            <div className="text-[10px] text-lime/70 mt-1.5 inline-flex gap-1.5">
              {msg.mode && <span>{MODE_LABEL[msg.mode]}</span>}
              {msg.output_length && <span>· {OUTPUT_LABEL[msg.output_length]}</span>}
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2 msg-in">
      <div className="avatar bg-lime/10 border border-lime/30 text-lime !w-7 !h-7 mt-0.5">
        <Crown className="w-3.5 h-3.5" />
      </div>
      <div className="max-w-[88%] bg-bg-card border border-bg-border rounded-2xl rounded-tl-md px-3.5 py-3">
        <Markdown text={msg.content} />
        {msg.credit_cost > 0 && (
          <div className="text-[10px] text-ink-dim mt-2 pt-2 border-t border-bg-border inline-flex gap-1.5">
            <span>소모 {formatCredits(msg.credit_cost)}</span>
            {msg.mode && <span>· {MODE_LABEL[msg.mode]}</span>}
            {msg.output_length && <span>· {OUTPUT_LABEL[msg.output_length]}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
