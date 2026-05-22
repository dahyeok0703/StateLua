import type { ChatMode, OutputLength } from "./types";

// === 크레딧 (루아 크레딧 / C) 정책 ===
// API 원가 기준 약 50%대 마진을 목표로 책정.

export const MODE_LABEL: Record<ChatMode, string> = {
  quick: "빠른 대화",
  normal: "기본 시뮬",
  detailed: "상세 시뮬",
  advanced: "고급 시뮬",
  master: "마스터 시뮬",
};

export const MODE_DESC: Record<ChatMode, string> = {
  quick: "가벼운 질문과 짧은 반응에 적합합니다.",
  normal: "일반적인 시뮬레이션 대화에 적합합니다.",
  detailed: "사건, 인물, 조직, 세계 상태를 더 자세히 반영합니다.",
  advanced: "중요한 장면과 복합적인 상황에 적합한 고급 응답입니다.",
  master: "세계관의 큰 전환점이나 매우 중요한 장면에 사용하는 최고급 응답입니다.",
};

export const MODE_BASE_COST: Record<ChatMode, number> = {
  quick: 3,
  normal: 8,
  detailed: 18,
  advanced: 70,
  master: 150,
};

export const OUTPUT_LABEL: Record<OutputLength, string> = {
  short: "짧게",
  default: "기본",
  long: "길게",
  veryLong: "초장문",
  max: "최대 출력",
};

export const OUTPUT_DESC: Record<OutputLength, string> = {
  short: "핵심만 짧게 답합니다.",
  default: "일반적인 분량으로 답합니다.",
  long: "상황과 반응을 더 자세히 설명합니다.",
  veryLong: "여러 관점과 장기 파장을 포함해 깊게 답합니다.",
  max: "가능한 한 자세한 보고서형 응답을 생성합니다.",
};

export const OUTPUT_MULT: Record<OutputLength, number> = {
  short: 0.7,
  default: 1.0,
  long: 1.5,
  veryLong: 2.3,
  max: 3.5,
};

export function calculateCost(mode: ChatMode, output: OutputLength): number {
  return Math.ceil(MODE_BASE_COST[mode] * OUTPUT_MULT[output]);
}

export function warningForCombo(
  mode: ChatMode,
  output: OutputLength
): string | null {
  if (mode === "quick" && output === "max") {
    return "빠른 대화는 짧은 응답에 최적화된 모드입니다. 긴 보고서가 필요하다면 기본 시뮬 또는 상세 시뮬을 권장합니다.";
  }
  if (mode === "master" && output === "short") {
    return "마스터 시뮬은 복잡한 상황을 깊게 분석하는 고급 모드입니다. 짧은 응답이 필요하다면 고급 시뮬 이하 모드를 권장합니다.";
  }
  return null;
}

// === 충전 상품 ===
export interface CreditPack {
  id: string;
  name: string;
  priceKRW: number;
  credits: number;
  tag?: string;
}

export const CREDIT_PACKS: CreditPack[] = [
  { id: "small", name: "소형팩", priceKRW: 3900, credits: 300 },
  { id: "basic", name: "기본팩", priceKRW: 9900, credits: 850 },
  { id: "popular", name: "인기팩", priceKRW: 19900, credits: 1900, tag: "인기" },
  { id: "immersive", name: "몰입팩", priceKRW: 49000, credits: 5200 },
  { id: "heavy", name: "헤비팩", priceKRW: 99000, credits: 11500, tag: "최대 혜택" },
];

// === 유저노트 / 분석 비용 ===
export const NOTE_FREE_LIMIT = 2000;
export const NOTE_EXTRA_BLOCK = 5000;
export const NOTE_EXTRA_COST = 10;

export function activeNoteCost(activeChars: number): number {
  const over = Math.max(0, activeChars - NOTE_FREE_LIMIT);
  return Math.ceil(over / NOTE_EXTRA_BLOCK) * NOTE_EXTRA_COST;
}

export const ANALYSIS_COSTS = {
  basic: 30,
  detailed: 80,
  ultra: 160,
  reanalyze_per_10k: 30,
  ultra_db_per_10k: 60,
  consistency: 80,
} as const;

export type AnalysisDepth = "basic" | "detailed" | "ultra";

export const ANALYSIS_LABEL: Record<AnalysisDepth, string> = {
  basic: "기본 세계관 분석",
  detailed: "상세 세계관 분석",
  ultra: "초상세 세계관 분석",
};
