import type {
  AIProvider,
  AIChatRequest,
  AIAnalyzeRequest,
  AnalyzeResult,
  AIInternalModel,
} from "@/lib/ai/types";
import type { AIResult } from "@/lib/types";
import { mockProvider } from "./mock";

// OpenAI Provider — 실제 키가 있을 때만 호출. 실패/미설정 시 Mock으로 폴백.
//
// 참고: 사용자에게는 모델명을 노출하지 않습니다.
// 내부 모델 식별만 model.model 필드에 저장됩니다.

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

async function callOpenAI(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userContent: string
): Promise<string> {
  const res = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.8,
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI error: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "";
}

export const openaiProvider: AIProvider = {
  name: "openai",
  async chat(req: AIChatRequest, model: AIInternalModel): Promise<AIResult> {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return mockProvider.chat(req, model);
    try {
      const historyText = req.history
        .map((h) => `[${h.role.toUpperCase()}] ${h.content}`)
        .join("\n\n");
      const userContent = `${req.worldContext}\n\n[이전 대화]\n${historyText}\n\n[사용자 새 입력]\n${req.userMessage}`;
      const reply = await callOpenAI(key, model.model, req.systemPrompt, userContent);
      // structured output을 안 쓰는 1차 단계: memory_patch는 mock에서 흉내내어 채움
      const patch = await mockProvider.chat(req, model);
      return { visible_reply: reply, memory_patch: patch.memory_patch };
    } catch (err) {
      console.error("[openai] fallback to mock:", err);
      return mockProvider.chat(req, model);
    }
  },
  async analyze(req: AIAnalyzeRequest, model: AIInternalModel): Promise<AnalyzeResult> {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return mockProvider.analyze(req, model);
    // 1차: 비용 안정성을 위해 mock 분석 결과 사용
    // 실제 구현 시 JSON 강제 모드 + JSON.parse로 교체
    return mockProvider.analyze(req, model);
  },
};
