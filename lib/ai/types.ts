import type { AIResult, ChatMode, OutputLength } from "@/lib/types";

export interface AIInternalModel {
  // 사용자에게 노출되지 않는 내부 모델 식별자
  vendor: "openai" | "anthropic" | "mock";
  model: string;
}

export interface AIChatRequest {
  mode: ChatMode;
  output: OutputLength;
  systemPrompt: string;
  worldContext: string; // 시스템에 합쳐서 전달되는 컨텍스트 (요약된 세계 상태 + 활성 유저노트 일부)
  history: Array<{ role: "user" | "assistant"; content: string }>;
  userMessage: string;
}

export interface AIAnalyzeRequest {
  depth: "basic" | "detailed" | "ultra";
  userNote: string;
  genre: string;
  leaderRole: string;
}

export interface AIProvider {
  name: string;
  chat(req: AIChatRequest, model: AIInternalModel): Promise<AIResult>;
  analyze(req: AIAnalyzeRequest, model: AIInternalModel): Promise<AnalyzeResult>;
}

export interface AnalyzeResult {
  country_name: string;
  leader_name: string;
  summary: string;
  factions: Array<{
    name: string;
    type: string;
    ideology: string;
    leader: string;
    influence: number;
    relationship_to_player: "우호" | "중립" | "긴장" | "적대";
    description: string;
  }>;
  characters: Array<{
    name: string;
    role: string;
    faction: string;
    description: string;
    influence: number;
    stance: string;
  }>;
  regions: Array<{
    name: string;
    type: string;
    status: string;
    issues: string[];
    description: string;
  }>;
  diplomacy: Array<{
    target_name: string;
    relation_score: number;
    status: "동맹" | "우호" | "중립" | "긴장" | "적대" | "전쟁";
    tension_level: number;
    notes: string;
  }>;
  potential_crises: string[];
  initial_stats: Record<string, number>;
}
