import type { ChatMode, OutputLength } from "./types";

// === 크레딧 (루아 크레딧 / C) 정책 ===

export const MODE_LABEL: Record<ChatMode, string> = {
  quick: "빠른 대화",
  normal: "기본 시뮬",
  detailed: "상세 시뮬",
  advanced: "고급 시뮬",
  master: "마스터 시뮬",
};

export const MODE_DESC: Record<ChatMode, string> = {
  quick: "짧은 반응, 현재 상황 확인, 간단한 질문",
  normal: "일반적인 국가 운영 대화, 정책 반응, 간단한 세계 반영",
  detailed: "정치·경제·외교·군사·여론 반응, 사건 로그 자동 저장",
  advanced: "장문 보고서, 복합 정치 상황, 선거, 외교갈등, 경제위기",
  master: "전쟁, 쿠데타, 헌법 개정, 정권 붕괴 등 국가 비상사태",
};

export const MODE_BASE_COST: Record<ChatMode, number> = {
  quick: 15,
  normal: 35,
  detailed: 75,
  advanced: 150,
  master: 300,
};

export const OUTPUT_LABEL: Record<OutputLength, string> = {
  short: "짧게",
  default: "기본",
  long: "길게",
  veryLong: "초장문",
  max: "최대 출력",
};

export const OUTPUT_DESC: Record<OutputLength, string> = {
  short: "핵심 결과만 간단히 출력합니다.",
  default: "일반적인 분량으로 응답합니다.",
  long: "정책 결과, 주요 반응, 부작용을 자세히 설명합니다.",
  veryLong: "정치·경제·외교·군사·여론을 나누어 장문 보고서로 출력합니다.",
  max: "장기 파장, 세력별 반응, 사건 로그, 후속 위기까지 최대한 자세히 출력합니다.",
};

export const OUTPUT_MULT: Record<OutputLength, number> = {
  short: 0.7,
  default: 1.0,
  long: 1.8,
  veryLong: 3.0,
  max: 5.0,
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
export const NOTE_FREE_LIMIT = 1000;
export const NOTE_EXTRA_BLOCK = 2000;
export const NOTE_EXTRA_COST = 15;

export function activeNoteCost(activeChars: number): number {
  const over = Math.max(0, activeChars - NOTE_FREE_LIMIT);
  return Math.ceil(over / NOTE_EXTRA_BLOCK) * NOTE_EXTRA_COST;
}

export const ANALYSIS_COSTS = {
  basic: 75,
  detailed: 175,
  ultra: 350,
  reanalyze_per_10k: 75,
  ultra_db_per_10k: 120,
  consistency: 175,
} as const;

export type AnalysisDepth = "basic" | "detailed" | "ultra";

export const ANALYSIS_LABEL: Record<AnalysisDepth, string> = {
  basic: "기본 세계관 분석",
  detailed: "상세 세계관 분석",
  ultra: "초상세 세계관 분석",
};
