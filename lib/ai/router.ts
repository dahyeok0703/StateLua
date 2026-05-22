import type { ChatMode } from "@/lib/types";
import type {
  AIProvider,
  AIInternalModel,
  AIChatRequest,
  AIAnalyzeRequest,
  AnalyzeResult,
} from "@/lib/ai/types";
import type { AIResult } from "@/lib/types";
import { mockProvider } from "./providers/mock";
import { openaiProvider } from "./providers/openai";
import { anthropicProvider } from "./providers/anthropic";

// === 내부 모델 라우팅 표 ===
// 사용자에게는 노출되지 않습니다.
// quick     -> openai nano
// normal    -> openai mini
// detailed  -> openai mini (+ db nano)
// advanced  -> claude sonnet
// master    -> claude opus
// summarize -> cheap (nano)
// worldAnalysis -> openai mini
// worldRebuild  -> claude sonnet/opus

type RoutingKind = ChatMode | "summarize" | "worldAnalysis" | "worldRebuild";

const ROUTING: Record<RoutingKind, AIInternalModel> = {
  quick: { vendor: "openai", model: "gpt-4o-mini" }, // nano 계열 자리표시
  normal: { vendor: "openai", model: "gpt-4o-mini" },
  detailed: { vendor: "openai", model: "gpt-4o-mini" },
  advanced: { vendor: "anthropic", model: "claude-sonnet-4-6" },
  master: { vendor: "anthropic", model: "claude-opus-4-7" },
  summarize: { vendor: "openai", model: "gpt-4o-mini" },
  worldAnalysis: { vendor: "openai", model: "gpt-4o-mini" },
  worldRebuild: { vendor: "anthropic", model: "claude-sonnet-4-6" },
};

function providerFor(model: AIInternalModel): AIProvider {
  if (model.vendor === "mock") return mockProvider;
  if (model.vendor === "openai") {
    return process.env.OPENAI_API_KEY ? openaiProvider : mockProvider;
  }
  if (model.vendor === "anthropic") {
    return process.env.ANTHROPIC_API_KEY ? anthropicProvider : mockProvider;
  }
  return mockProvider;
}

export async function routeChat(req: AIChatRequest): Promise<AIResult> {
  const model = ROUTING[req.mode];
  const provider = providerFor(model);
  return provider.chat(req, model);
}

export async function routeAnalyze(req: AIAnalyzeRequest): Promise<AnalyzeResult> {
  const model = ROUTING.worldAnalysis;
  const provider = providerFor(model);
  return provider.analyze(req, model);
}

export function isMockMode(): boolean {
  return !process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY;
}
