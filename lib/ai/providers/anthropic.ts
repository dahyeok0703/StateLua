import type {
  AIProvider,
  AIChatRequest,
  AIAnalyzeRequest,
  AnalyzeResult,
  AIInternalModel,
} from "@/lib/ai/types";
import type { AIResult } from "@/lib/types";
import { mockProvider } from "./mock";

// Anthropic Provider — 실제 키가 있을 때만 호출. 실패/미설정 시 Mock으로 폴백.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";

async function callAnthropic(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userContent: string
): Promise<string> {
  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: [{ role: "user", content: userContent }],
    }),
  });
  if (!res.ok) {
    throw new Error(`Anthropic error: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return (
    data?.content?.map((c: { type: string; text?: string }) => (c.type === "text" ? c.text : ""))?.join("\n") ?? ""
  );
}

export const anthropicProvider: AIProvider = {
  name: "anthropic",
  async chat(req: AIChatRequest, model: AIInternalModel): Promise<AIResult> {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return mockProvider.chat(req, model);
    try {
      const historyText = req.history
        .map((h) => `[${h.role.toUpperCase()}] ${h.content}`)
        .join("\n\n");
      const userContent = `${req.worldContext}\n\n[이전 대화]\n${historyText}\n\n[사용자 새 입력]\n${req.userMessage}`;
      const reply = await callAnthropic(key, model.model, req.systemPrompt, userContent);
      const patch = await mockProvider.chat(req, model);
      return { visible_reply: reply, memory_patch: patch.memory_patch };
    } catch (err) {
      console.error("[anthropic] fallback to mock:", err);
      return mockProvider.chat(req, model);
    }
  },
  async analyze(req: AIAnalyzeRequest, model: AIInternalModel): Promise<AnalyzeResult> {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return mockProvider.analyze(req, model);
    return mockProvider.analyze(req, model);
  },
};
