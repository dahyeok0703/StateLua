import type {
  AIProvider,
  AIChatRequest,
  AIAnalyzeRequest,
  AnalyzeResult,
  AIInternalModel,
} from "@/lib/ai/types";
import type { AIResult, OutputLength } from "@/lib/types";

const LENGTH_TARGET: Record<OutputLength, number> = {
  short: 1,
  default: 3,
  long: 5,
  veryLong: 7,
  max: 9,
};

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function fabricateReply(req: AIChatRequest): string {
  const h = hash(req.userMessage + req.mode + req.output);
  const sectionsAll = [
    {
      title: "행정/실무 검토",
      body: [
        "관계 부처 합동 검토 결과, 제안된 정책은 단기적으로 행정 부담을 가중시키지만 6~12개월 시점에서 가시적 성과가 예상됩니다.",
        "예산실은 추경 없이도 기존 예비비로 1단계 집행이 가능하다고 보고했습니다.",
        "정책 추진 시 행정 효율 -2, 다만 정책 집행이 성공할 경우 +4의 회복이 기대됩니다.",
      ],
    },
    {
      title: "정치권 반응",
      body: [
        "여당은 표면적으로 지지 입장을 발표했으나, 비주류 의원 일부가 절차상의 문제를 제기하고 있습니다.",
        "제1야당은 즉각 \"국정 운영의 일방통행\"이라며 반발했고, 본회의 보이콧 가능성을 시사했습니다.",
        "원내 교섭단체 간 비공식 협의가 시작되었으며, 정파 간 거래 카드가 형성되는 중입니다.",
      ],
    },
    {
      title: "여론 및 언론",
      body: [
        "주요 일간지의 사설은 신중론과 지지론으로 양분되었으며, 보수 성향 매체는 안보 영향을 강조했습니다.",
        "온라인 여론은 초기 부정 우위에서 24시간 내 중립 다수로 이동 중입니다.",
        "전국 여론조사 시뮬레이션 기준 지지율 변화 추정: -3 ~ +1 사이 변동.",
      ],
    },
    {
      title: "외교적 파장",
      body: [
        "주변국 외교부는 공식 논평을 자제했으나, 비공식 채널에서는 우려가 전달되었습니다.",
        "동맹국은 \"내부 정책 결정을 존중한다\"는 입장이며 추가 협의를 제안했습니다.",
        "외교 긴장도 +2 추정. 단, 다자기구 차원의 외교 점수는 영향 없음.",
      ],
    },
    {
      title: "경제적 영향",
      body: [
        "주식시장은 발표 직후 단기 변동성을 보였으나 마감가는 보합권에서 형성되었습니다.",
        "환율은 0.4% 약세, 채권 시장은 안정적입니다.",
        "기업 단체는 \"세부안에 따라 환영 또는 우려\"라는 단서를 단 입장을 냈습니다.",
      ],
    },
    {
      title: "군사·치안 영향",
      body: [
        "국방부는 즉각 영향은 없으나 중장기적으로 작전 운용에 영향이 있을 수 있다는 보고를 올렸습니다.",
        "경찰청은 관련 집회 신고가 3건 접수되었으며, 모두 평화 집회로 분류되었음을 보고했습니다.",
      ],
    },
    {
      title: "후속 위험 및 잠재 위기",
      body: [
        "1) 야당의 장외 투쟁이 격화될 경우 의회 정상화가 지연될 가능성.",
        "2) 시장 변동성이 추가 확대될 경우 통화 당국의 개입이 검토될 수 있습니다.",
        "3) 동맹국과의 의제 충돌이 다음 외교 회담에서 표면화될 가능성이 있습니다.",
      ],
    },
    {
      title: "수치 변화 요약",
      body: [
        "지지율 -2, 외교긴장도 +2, 경제안정도 -1, 사회갈등 +1, 행정효율 -1",
        "(시뮬레이션상 추정치이며, 사용자 결정 및 후속 사건에 따라 조정될 수 있습니다.)",
      ],
    },
    {
      title: "참모진 조언",
      body: [
        "정책실장은 \"발표 전에 야당 원내대표와 비공식 채널을 확보할 것\"을 권고했습니다.",
        "정무수석은 지방 시도지사 협의체와의 사전 조율이 필요하다고 보고했습니다.",
      ],
    },
  ];

  const sectionCount = LENGTH_TARGET[req.output];
  const sections = [];
  for (let i = 0; i < sectionCount; i++) {
    const s = sectionsAll[(h + i) % sectionsAll.length];
    sections.push(`### ${s.title}\n${s.body.join("\n\n")}`);
  }

  const header = `> Simora 시뮬레이션 응답 — 모드: ${req.mode}, 출력량: ${req.output}\n> (Mock AI Provider — 실제 API 키가 설정되면 자동으로 전환됩니다.)`;
  const intro = `## ${pick(["대통령 집무실 보고", "총리 비서실 메모", "참모진 통합 브리핑", "국가전략실 보고"], h)}\n\n사용자 지시: **"${req.userMessage.slice(0, 80)}${req.userMessage.length > 80 ? "..." : ""}"**`;

  return [header, intro, ...sections].join("\n\n");
}

function fabricatePatch(req: AIChatRequest): AIResult["memory_patch"] {
  const h = hash(req.userMessage);
  const statKeys = [
    "지지율",
    "재정안정도",
    "경제안정도",
    "치안",
    "군사대비",
    "외교긴장도",
    "사회갈등",
    "행정효율",
  ] as const;
  const changes = [];
  const count = req.output === "short" ? 2 : req.output === "default" ? 3 : 5;
  for (let i = 0; i < count; i++) {
    const key = statKeys[(h + i * 3) % statKeys.length];
    const delta = (((h >> (i * 2)) & 7) - 3); // -3 ~ +4
    if (delta !== 0) changes.push({ key, delta, reason: "정책 발표 여파" });
  }

  return {
    new_events:
      req.mode === "detailed" || req.mode === "advanced" || req.mode === "master"
        ? [
            {
              title: `${req.userMessage.slice(0, 24)}${req.userMessage.length > 24 ? "..." : ""} — 정책 발표`,
              content: "AI 시뮬레이션 결과 자동 기록된 사건입니다.",
              importance: req.mode === "master" ? "치명" : "보통",
              tags: ["정책", "여론"],
            },
          ]
        : [],
    updated_characters: [],
    updated_factions: [],
    updated_regions: [],
    updated_relations: [],
    stat_changes: changes as AIResult["memory_patch"]["stat_changes"],
    summary: "정책 발표에 따른 단기 정치·경제·외교 반응이 기록되었습니다.",
  };
}

function fabricateAnalyze(req: AIAnalyzeRequest): AnalyzeResult {
  const isPolitics = req.genre === "현대정치" || req.genre === "경제위기" || req.genre === "전쟁위기";
  const country = isPolitics ? "대한가공국" : req.genre === "판타지국가" ? "엘디리아 왕국" : "노바 연합";
  const leader = req.leaderRole === "대통령" ? "김민호 대통령" : req.leaderRole === "국왕" ? "에디언 3세" : "지도자";

  const baseFactions = [
    { name: "국민연합당", type: "정당", ideology: "중도보수", leader: "이주영 대표", influence: 68, relationship_to_player: "우호" as const, description: "주요 여당. 시장 친화적 정책을 표방." },
    { name: "민주진보당", type: "정당", ideology: "중도진보", leader: "박서연 대표", influence: 55, relationship_to_player: "긴장" as const, description: "제1야당. 복지·노동 의제 주도." },
    { name: "녹색미래당", type: "정당", ideology: "환경·진보", leader: "정하늘 대표", influence: 18, relationship_to_player: "중립" as const, description: "원외 진보 정당. 청년층 지지 상승세." },
    { name: "국군 통수권 협의체", type: "군부", ideology: "안보 보수", leader: "합동참모의장", influence: 42, relationship_to_player: "중립" as const, description: "군 수뇌부 회의체." },
    { name: "전국상공인연합", type: "재벌·경제단체", ideology: "친기업", leader: "회장단", influence: 50, relationship_to_player: "우호" as const, description: "주요 대기업 협의체." },
    { name: "전국노동조합총연맹", type: "노동조합", ideology: "진보", leader: "위원장", influence: 38, relationship_to_player: "긴장" as const, description: "전국 단위 노조 연합." },
  ];

  const baseCharacters = [
    { name: "이주영", role: "여당 대표", faction: "국민연합당", description: "당내 강경파를 통제 가능한 실무형 리더.", influence: 70, stance: "협조적이나 본인의 정치적 셈법이 있음" },
    { name: "박서연", role: "야당 대표", faction: "민주진보당", description: "원내 전략에 능숙. 미디어 대응력이 강함.", influence: 65, stance: "강경 견제" },
    { name: "최도윤", role: "비서실장", faction: "행정부", description: "정책 조율의 중심. 지도자의 핵심 측근.", influence: 55, stance: "지도자 친위" },
    { name: "한지윤", role: "경제부총리", faction: "행정부", description: "거시경제 운용 책임자.", influence: 50, stance: "기술관료형 중립" },
    { name: "송재혁", role: "외교부 장관", faction: "행정부", description: "주변국 협상 경험 풍부.", influence: 48, stance: "온건 협상파" },
    { name: "조민서", role: "여론조사 분석가", faction: "민간", description: "정권 지지율 흐름을 가장 빠르게 읽음.", influence: 25, stance: "중립" },
  ];

  const baseRegions = [
    { name: "수도 한라성", type: "수도", status: "안정", issues: ["주거 가격 상승"], description: "정치·경제 중심지." },
    { name: "남부 해항구", type: "광역시", status: "주의", issues: ["청년 실업", "지방 소멸 우려"], description: "최대 항만 도시." },
    { name: "북부 산림주", type: "도", status: "안정", issues: ["인구 감소"], description: "임업·관광 중심." },
    { name: "동부 공업주", type: "광역시", status: "긴장", issues: ["대규모 파업 가능성"], description: "중공업 산업단지." },
    { name: "서부 자치주", type: "자치주", status: "안정", issues: ["지방 분권 요구"], description: "독립성이 강한 자치 의회 보유." },
  ];

  const baseDiplomacy = [
    { target_name: "이웃 강대국 자린", relation_score: -10, status: "긴장" as const, tension_level: 60, notes: "국경 분쟁 잠재." },
    { target_name: "동맹국 캘런", relation_score: 70, status: "동맹" as const, tension_level: 15, notes: "군사 동맹 유지 중." },
    { target_name: "경제대국 메리타", relation_score: 30, status: "우호" as const, tension_level: 20, notes: "주요 수출국." },
    { target_name: "국제기구 UNFC", relation_score: 20, status: "중립" as const, tension_level: 10, notes: "협력 회원국." },
  ];

  const sliceBy = req.depth === "basic" ? 0.6 : req.depth === "detailed" ? 1 : 1.3;
  const f = baseFactions.slice(0, Math.ceil(baseFactions.length * sliceBy));
  const c = baseCharacters.slice(0, Math.ceil(baseCharacters.length * sliceBy));
  const r = baseRegions.slice(0, Math.ceil(baseRegions.length * sliceBy));
  const d = baseDiplomacy.slice(0, Math.ceil(baseDiplomacy.length * sliceBy));

  return {
    country_name: country,
    leader_name: leader,
    summary: `${req.genre} 장르의 ${req.leaderRole} 역할 시뮬레이션. Mock 분석기로 생성된 초기 세계관 DB입니다.`,
    factions: f,
    characters: c,
    regions: r,
    diplomacy: d,
    potential_crises: [
      "여소야대 의회로 인한 입법 마비",
      "주변 강대국과의 외교 충돌",
      "청년 실업 및 지방 소멸",
      "예산 적자 누적",
      "에너지 가격 변동 리스크",
    ],
    initial_stats: {
      지지율: 52,
      재정안정도: 55,
      경제안정도: 50,
      치안: 70,
      군사대비: 60,
      외교긴장도: 55,
      사회갈등: 55,
      행정효율: 60,
      국제신뢰도: 60,
      위기지수: 50,
    },
  };
}

export const mockProvider: AIProvider = {
  name: "mock",
  async chat(req: AIChatRequest, _model: AIInternalModel): Promise<AIResult> {
    // 약간의 지연으로 사실감
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 500));
    return {
      visible_reply: fabricateReply(req),
      memory_patch: fabricatePatch(req),
    };
  },
  async analyze(req: AIAnalyzeRequest): Promise<AnalyzeResult> {
    await new Promise((r) => setTimeout(r, 400 + Math.random() * 600));
    return fabricateAnalyze(req);
  },
};
