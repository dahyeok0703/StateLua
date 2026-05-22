"use client";

// MVP용 클라이언트 사이드 스토어. localStorage 기반.
// 추후 Supabase로 교체 가능하도록 동일한 인터페이스를 export.

import type {
  Simulation,
  UserNote,
  WorldState,
  Faction,
  Character,
  Region,
  DiplomaticRelation,
  EventLog,
  ChatMessage,
  CreditLedger,
  WorldStats,
} from "./types";
import { uid, nowIso } from "./utils";
import { buildDemo } from "./demo";

const ROOT_KEY = "statelua/v1";
const DEFAULT_USER_ID = "demo-user";
const INITIAL_CREDITS = 2000;

interface StoreShape {
  user_id: string;
  credits: number;
  simulations: Simulation[];
  notes: UserNote[];
  worlds: WorldState[];
  factions: Faction[];
  characters: Character[];
  regions: Region[];
  diplomacy: DiplomaticRelation[];
  events: EventLog[];
  messages: ChatMessage[];
  ledger: CreditLedger[];
  settings: {
    default_mode: "quick" | "normal" | "detailed" | "advanced" | "master";
    default_output: "short" | "default" | "long" | "veryLong" | "max";
    auto_event_log: boolean;
    auto_db_update: boolean;
  };
  initialized: boolean;
}

function emptyStore(): StoreShape {
  return {
    user_id: DEFAULT_USER_ID,
    credits: INITIAL_CREDITS,
    simulations: [],
    notes: [],
    worlds: [],
    factions: [],
    characters: [],
    regions: [],
    diplomacy: [],
    events: [],
    messages: [],
    ledger: [],
    settings: {
      default_mode: "normal",
      default_output: "default",
      auto_event_log: true,
      auto_db_update: true,
    },
    initialized: false,
  };
}

function read(): StoreShape {
  if (typeof window === "undefined") return emptyStore();
  try {
    const raw = window.localStorage.getItem(ROOT_KEY);
    if (!raw) return emptyStore();
    return JSON.parse(raw) as StoreShape;
  } catch {
    return emptyStore();
  }
}

function write(s: StoreShape) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ROOT_KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent("statelua:update"));
}

export function ensureInitialized(): StoreShape {
  let s = read();
  if (!s.initialized) {
    const demo = buildDemo(s.user_id);
    s.simulations.push(demo.simulation);
    s.notes.push(demo.note);
    s.worlds.push(demo.world);
    s.factions.push(...demo.factions);
    s.characters.push(...demo.characters);
    s.regions.push(...demo.regions);
    s.diplomacy.push(...demo.diplomacy);
    s.events.push(...demo.events);
    s.messages.push(...demo.messages);
    s.ledger.push({
      id: uid("led"),
      user_id: s.user_id,
      type: "grant",
      amount: INITIAL_CREDITS,
      balance_after: INITIAL_CREDITS,
      description: "신규 가입 무료 크레딧",
      created_at: nowIso(),
    });
    s.initialized = true;
    write(s);
  }
  return s;
}

// === Read-only accessors ===
export function getStore(): StoreShape {
  return read();
}

export function getCredits(): number {
  return read().credits;
}

export function getSimulations(): Simulation[] {
  return read().simulations;
}

export function getSimulation(id: string): Simulation | undefined {
  return read().simulations.find((x) => x.id === id);
}

export function getNote(simId: string): UserNote | undefined {
  return read().notes.find((n) => n.simulation_id === simId);
}

export function getWorld(simId: string): WorldState | undefined {
  return read().worlds.find((w) => w.simulation_id === simId);
}

export function getMessages(simId: string): ChatMessage[] {
  return read()
    .messages.filter((m) => m.simulation_id === simId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function getFactions(simId: string): Faction[] {
  return read().factions.filter((x) => x.simulation_id === simId);
}

export function getCharacters(simId: string): Character[] {
  return read().characters.filter((x) => x.simulation_id === simId);
}

export function getRegions(simId: string): Region[] {
  return read().regions.filter((x) => x.simulation_id === simId);
}

export function getDiplomacy(simId: string): DiplomaticRelation[] {
  return read().diplomacy.filter((x) => x.simulation_id === simId);
}

export function getEvents(simId: string): EventLog[] {
  return read()
    .events.filter((x) => x.simulation_id === simId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getLedger(): CreditLedger[] {
  return read().ledger.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getSettings() {
  return read().settings;
}

// === Mutations ===
export function createSimulation(
  input: Omit<Simulation, "id" | "created_at" | "updated_at" | "user_id"> & {
    note_text: string;
    active_limit: number;
  }
): { simulation: Simulation; note: UserNote; world: WorldState } {
  const s = read();
  const now = nowIso();
  const simulation: Simulation = {
    id: uid("sim"),
    user_id: s.user_id,
    title: input.title,
    genre: input.genre,
    leader_role: input.leader_role,
    realism_level: input.realism_level,
    response_style: input.response_style,
    current_date_label: input.current_date_label,
    country_name: input.country_name,
    leader_name: input.leader_name,
    created_at: now,
    updated_at: now,
  };
  const note: UserNote = {
    id: uid("note"),
    simulation_id: simulation.id,
    raw_text: input.note_text,
    active_character_limit: input.active_limit,
    analyzed_at: null,
    analysis_status: "idle",
  };
  const world: WorldState = {
    id: uid("world"),
    simulation_id: simulation.id,
    stats: {
      지지율: 50,
      재정안정도: 50,
      경제안정도: 50,
      치안: 60,
      군사대비: 55,
      외교긴장도: 50,
      사회갈등: 50,
      행정효율: 55,
      국제신뢰도: 55,
      위기지수: 45,
    },
    major_crises: [],
    updated_at: now,
  };
  s.simulations.push(simulation);
  s.notes.push(note);
  s.worlds.push(world);
  write(s);
  return { simulation, note, world };
}

export function updateNote(simId: string, patch: Partial<UserNote>) {
  const s = read();
  const idx = s.notes.findIndex((n) => n.simulation_id === simId);
  if (idx >= 0) {
    s.notes[idx] = { ...s.notes[idx], ...patch };
    write(s);
  }
}

export function appendMessage(msg: ChatMessage) {
  const s = read();
  s.messages.push(msg);
  write(s);
}

export function applyStatChanges(
  simId: string,
  changes: Array<{ key: keyof WorldStats; delta: number }>
) {
  const s = read();
  const w = s.worlds.find((x) => x.simulation_id === simId);
  if (!w) return;
  for (const c of changes) {
    const cur = w.stats[c.key] ?? 50;
    let nv = cur + c.delta;
    if (nv < 0) nv = 0;
    if (nv > 100) nv = 100;
    w.stats[c.key] = nv;
  }
  w.updated_at = nowIso();
  write(s);
}

export function addEvent(ev: Omit<EventLog, "id" | "created_at">) {
  const s = read();
  s.events.push({ ...ev, id: uid("e"), created_at: nowIso() });
  write(s);
}

export function spendCredits(amount: number, description: string): boolean {
  const s = read();
  if (s.credits < amount) return false;
  s.credits -= amount;
  s.ledger.push({
    id: uid("led"),
    user_id: s.user_id,
    type: "spend",
    amount,
    balance_after: s.credits,
    description,
    created_at: nowIso(),
  });
  write(s);
  return true;
}

export function chargeCredits(amount: number, description: string) {
  const s = read();
  s.credits += amount;
  s.ledger.push({
    id: uid("led"),
    user_id: s.user_id,
    type: "charge",
    amount,
    balance_after: s.credits,
    description,
    created_at: nowIso(),
  });
  write(s);
}

export function replaceWorldDB(
  simId: string,
  payload: {
    country_name: string;
    leader_name: string;
    factions: Omit<Faction, "id" | "simulation_id">[];
    characters: Omit<Character, "id" | "simulation_id">[];
    regions: Omit<Region, "id" | "simulation_id">[];
    diplomacy: Omit<DiplomaticRelation, "id" | "simulation_id">[];
    initial_stats: Partial<WorldStats>;
    potential_crises: string[];
  }
) {
  const s = read();
  const sim = s.simulations.find((x) => x.id === simId);
  if (sim) {
    sim.country_name = payload.country_name;
    sim.leader_name = payload.leader_name;
    sim.updated_at = nowIso();
  }
  s.factions = s.factions.filter((x) => x.simulation_id !== simId);
  s.characters = s.characters.filter((x) => x.simulation_id !== simId);
  s.regions = s.regions.filter((x) => x.simulation_id !== simId);
  s.diplomacy = s.diplomacy.filter((x) => x.simulation_id !== simId);
  for (const f of payload.factions) s.factions.push({ ...f, id: uid("f"), simulation_id: simId });
  for (const c of payload.characters) s.characters.push({ ...c, id: uid("c"), simulation_id: simId });
  for (const r of payload.regions) s.regions.push({ ...r, id: uid("r"), simulation_id: simId });
  for (const d of payload.diplomacy) s.diplomacy.push({ ...d, id: uid("d"), simulation_id: simId });
  const w = s.worlds.find((x) => x.simulation_id === simId);
  if (w) {
    const base = w.stats;
    w.stats = { ...base, ...(payload.initial_stats as WorldStats) } as WorldStats;
    w.major_crises = payload.potential_crises;
    w.updated_at = nowIso();
  }
  const note = s.notes.find((n) => n.simulation_id === simId);
  if (note) {
    note.analyzed_at = nowIso();
    note.analysis_status = "done";
  }
  write(s);
}

export function saveSettings(patch: Partial<StoreShape["settings"]>) {
  const s = read();
  s.settings = { ...s.settings, ...patch };
  write(s);
}

export function resetAll() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ROOT_KEY);
  window.dispatchEvent(new CustomEvent("statelua:update"));
}
