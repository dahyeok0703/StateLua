// === 도메인 타입 정의 ===
// 실제 Supabase 스키마와 동일한 형태를 의도. MVP에서는 로컬 스토리지로 구현.

export type Genre =
  | "현대정치"
  | "대체역사"
  | "전쟁위기"
  | "경제위기"
  | "판타지국가"
  | "SF국가"
  | "도시국가"
  | "제국운영";

export type LeaderRole =
  | "대통령"
  | "총리"
  | "국왕"
  | "황제"
  | "독재자"
  | "군정 지도자"
  | "반군 지도자"
  | "총독"
  | "행정관"
  | "기타";

export type RealismLevel = "느슨함" | "보통" | "현실적" | "냉혹한 현실주의";

export type ResponseStyle =
  | "대통령 보고서식"
  | "관료 보고서식"
  | "뉴스식"
  | "소설식"
  | "게임마스터식"
  | "복합 시점";

export type ChatMode = "quick" | "normal" | "detailed" | "advanced" | "master";

export type OutputLength = "short" | "default" | "long" | "veryLong" | "max";

export interface Simulation {
  id: string;
  user_id: string;
  title: string;
  genre: Genre;
  leader_role: LeaderRole;
  realism_level: RealismLevel;
  response_style: ResponseStyle;
  current_date_label: string;
  country_name: string;
  leader_name: string;
  created_at: string;
  updated_at: string;
}

export interface UserNote {
  id: string;
  simulation_id: string;
  raw_text: string;
  active_character_limit: number; // AI가 실제로 반영하는 활성 글자 수
  analyzed_at: string | null;
  analysis_status: "idle" | "analyzing" | "done" | "error";
}

export interface WorldStats {
  지지율: number;
  재정안정도: number;
  경제안정도: number;
  치안: number;
  군사대비: number;
  외교긴장도: number;
  사회갈등: number;
  행정효율: number;
  국제신뢰도: number;
  위기지수: number;
}

export interface WorldState {
  id: string;
  simulation_id: string;
  stats: WorldStats;
  major_crises: string[];
  updated_at: string;
}

export interface Character {
  id: string;
  simulation_id: string;
  name: string;
  role: string;
  faction: string;
  description: string;
  influence: number; // 0-100
  stance: string;
  status: "active" | "inactive" | "deceased";
}

export interface Faction {
  id: string;
  simulation_id: string;
  name: string;
  type: string; // 정당, 군부, 종교, 재벌, 시민단체 등
  ideology: string;
  leader: string;
  influence: number; // 0-100
  relationship_to_player: "우호" | "중립" | "긴장" | "적대";
  description: string;
}

export interface Region {
  id: string;
  simulation_id: string;
  name: string;
  type: string; // 수도, 광역시, 도, 자치주, 해외영토 등
  status: string;
  issues: string[];
  description: string;
}

export interface DiplomaticRelation {
  id: string;
  simulation_id: string;
  target_name: string;
  relation_score: number; // -100 ~ 100
  status: "동맹" | "우호" | "중립" | "긴장" | "적대" | "전쟁";
  tension_level: number; // 0-100
  notes: string;
}

export interface EventLog {
  id: string;
  simulation_id: string;
  date_label: string;
  title: string;
  content: string;
  importance: "낮음" | "보통" | "높음" | "치명";
  tags: string[];
  created_at: string;
}

export interface ChatMessage {
  id: string;
  simulation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  mode: ChatMode | null;
  output_length: OutputLength | null;
  credit_cost: number;
  created_at: string;
}

export interface CreditLedger {
  id: string;
  user_id: string;
  type: "charge" | "spend" | "refund" | "grant";
  amount: number;
  balance_after: number;
  description: string;
  created_at: string;
}

// === AI Memory Patch (서버가 응답에 함께 반환) ===
export interface MemoryPatch {
  new_events: Array<{
    title: string;
    content: string;
    importance: EventLog["importance"];
    tags: string[];
  }>;
  updated_characters: Array<Partial<Character> & { name: string }>;
  updated_factions: Array<Partial<Faction> & { name: string }>;
  updated_regions: Array<Partial<Region> & { name: string }>;
  updated_relations: Array<Partial<DiplomaticRelation> & { target_name: string }>;
  stat_changes: Array<{ key: keyof WorldStats; delta: number; reason?: string }>;
  summary: string;
}

export interface AIResult {
  visible_reply: string;
  memory_patch: MemoryPatch;
}
