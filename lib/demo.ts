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
} from "@/lib/types";
import { uid, nowIso } from "./utils";

export const DEMO_USER_NOTE = `# 가상공화국 2032 — 세계관 설정

## 국가 개요
가상공화국은 인구 약 4,700만의 중견 선진국으로, 1인당 GDP는 3.8만 달러 수준이다.
대통령 중심제이며 단원제 의회(정원 320석)를 운영한다. 군은 60만 명 규모로,
주변 강대국 사이의 전략적 완충지대 역할을 한다.

## 정치 지형
- 여당: 국민연합당 (중도보수, 의석 142석) — 시장친화·동맹강화
- 제1야당: 민주진보당 (중도진보, 의석 138석) — 복지·노동 중심
- 원외정당: 녹색미래당 (환경·진보, 청년 지지층) — 지방의회에서 영향력 확대
- 의회 구도: 여소야대. 단독 입법 불가, 협상 정치가 필수.

## 현재 시점
2032년 3월. 신임 대통령 김민호가 취임 6개월차. 취임 100일 지지율은 49%로 시작했으나,
경기 둔화와 외교 마찰로 현재 42% 수준까지 하락. 야당은 추경 예산을 매개로 정국 주도권을 노린다.

## 경제
- 성장률: 1.1% (둔화 국면)
- 청년실업률: 9.4%
- 가계부채 GDP 대비 105%
- 수출 비중이 큰 산업: 반도체, 자동차, 정유
- 최근 이슈: 환율 약세, 주요 수출국의 보호무역 강화

## 안보 / 외교
- 동맹국: 캘런 연방 (군사동맹, 자국 영토에 캘런군 1만 명 주둔)
- 잠재적 위협: 이웃 강대국 자린 — 영토 분쟁 + 사이버 공격 빈도 증가
- 경제 파트너: 메리타 — 최대 무역상대국이나 정치적으로는 거리감
- 다자기구: UNFC, 아시아-태평양 경제협력체에 적극 참여

## 사회 갈등 축
1. 청년실업과 지방소멸: 수도권 집중과 지방 공동화가 동시에 진행 중
2. 국방개혁 vs 복지예산: 군 현대화와 노령연금 확대가 예산을 두고 충돌
3. 이민·노동 정책: 외국인 노동자 유입에 대한 사회적 논쟁
4. 기후 정책: 산업계 vs 환경단체 — 재생에너지 전환 속도 논쟁

## 주요 인물
- 이주영 (국민연합당 대표): 당내 강경파 통제 가능. 대통령에게 협조적이나 정치적 셈법 보유
- 박서연 (민주진보당 대표): 미디어 전략에 능숙. 강경 견제 노선
- 최도윤 (대통령 비서실장): 정책 조율 핵심
- 한지윤 (경제부총리): 거시경제 운용 책임
- 송재혁 (외교부 장관): 자린과의 협상 경험 풍부
- 윤상혁 (합참의장): 캘런과의 군사 협의 책임자

## 잠재 위기
- 자린의 국경 도발 가능성
- 추경 부결로 인한 정국 마비
- 수도권 부동산 가격 재상승
- 캘런의 자국 주둔 비용 인상 요구

## 사용자 역할
당신은 신임 대통령 김민호이다. 임기 5년, 단임제. 다음 5년 안에 무엇을 남길지가 핵심 과제다.
`;

export function buildDemo(userId: string): {
  simulation: Simulation;
  note: UserNote;
  world: WorldState;
  factions: Faction[];
  characters: Character[];
  regions: Region[];
  diplomacy: DiplomaticRelation[];
  events: EventLog[];
  messages: ChatMessage[];
} {
  const simId = "sim_demo_2032";
  const now = nowIso();
  const simulation: Simulation = {
    id: simId,
    user_id: userId,
    title: "가상공화국 2032",
    genre: "현대정치",
    leader_role: "대통령",
    realism_level: "현실적",
    response_style: "복합 시점",
    current_date_label: "2032년 3월 12일",
    country_name: "가상공화국",
    leader_name: "김민호",
    created_at: now,
    updated_at: now,
  };
  const note: UserNote = {
    id: uid("note"),
    simulation_id: simId,
    raw_text: DEMO_USER_NOTE,
    active_character_limit: Math.max(1000, Math.min(DEMO_USER_NOTE.length, 4000)),
    analyzed_at: now,
    analysis_status: "done",
  };
  const world: WorldState = {
    id: uid("world"),
    simulation_id: simId,
    stats: {
      지지율: 42,
      재정안정도: 55,
      경제안정도: 48,
      치안: 72,
      군사대비: 65,
      외교긴장도: 62,
      사회갈등: 60,
      행정효율: 58,
      국제신뢰도: 64,
      위기지수: 55,
    },
    major_crises: ["여소야대 의회", "자린과의 외교 마찰", "청년실업"],
    updated_at: now,
  };
  const factions: Faction[] = [
    { id: uid("f"), simulation_id: simId, name: "국민연합당", type: "정당", ideology: "중도보수", leader: "이주영", influence: 68, relationship_to_player: "우호", description: "주요 여당. 시장친화 정책 표방." },
    { id: uid("f"), simulation_id: simId, name: "민주진보당", type: "정당", ideology: "중도진보", leader: "박서연", influence: 65, relationship_to_player: "긴장", description: "제1야당. 복지·노동 의제 주도." },
    { id: uid("f"), simulation_id: simId, name: "녹색미래당", type: "정당", ideology: "환경·진보", leader: "정하늘", influence: 18, relationship_to_player: "중립", description: "원외 진보 정당." },
    { id: uid("f"), simulation_id: simId, name: "전국상공인연합", type: "재벌·경제단체", ideology: "친기업", leader: "회장단", influence: 50, relationship_to_player: "우호", description: "주요 대기업 협의체." },
    { id: uid("f"), simulation_id: simId, name: "전국노동조합총연맹", type: "노동조합", ideology: "진보", leader: "위원장", influence: 38, relationship_to_player: "긴장", description: "전국 단위 노조 연합." },
  ];
  const characters: Character[] = [
    { id: uid("c"), simulation_id: simId, name: "이주영", role: "여당 대표", faction: "국민연합당", description: "당내 강경파 통제 가능. 협조적이나 정치적 셈법 보유.", influence: 70, stance: "조건부 협조", status: "active" },
    { id: uid("c"), simulation_id: simId, name: "박서연", role: "야당 대표", faction: "민주진보당", description: "미디어 전략에 능숙. 강경 견제.", influence: 68, stance: "강경 견제", status: "active" },
    { id: uid("c"), simulation_id: simId, name: "최도윤", role: "대통령 비서실장", faction: "행정부", description: "정책 조율의 중심. 대통령 핵심 측근.", influence: 55, stance: "친 대통령", status: "active" },
    { id: uid("c"), simulation_id: simId, name: "한지윤", role: "경제부총리", faction: "행정부", description: "거시경제 운용 책임.", influence: 50, stance: "기술관료형 중립", status: "active" },
    { id: uid("c"), simulation_id: simId, name: "송재혁", role: "외교부 장관", faction: "행정부", description: "자린과의 협상 경험 풍부.", influence: 48, stance: "온건 협상파", status: "active" },
    { id: uid("c"), simulation_id: simId, name: "윤상혁", role: "합참의장", faction: "국군", description: "캘런과의 군사 협의 책임자.", influence: 52, stance: "안보 보수", status: "active" },
  ];
  const regions: Region[] = [
    { id: uid("r"), simulation_id: simId, name: "수도 한라성", type: "수도", status: "안정", issues: ["주거 가격", "교통 혼잡"], description: "정치·경제 중심지." },
    { id: uid("r"), simulation_id: simId, name: "남부 해항구", type: "광역시", status: "주의", issues: ["청년실업", "지방소멸 우려"], description: "최대 항만 도시." },
    { id: uid("r"), simulation_id: simId, name: "동부 공업주", type: "광역시", status: "긴장", issues: ["대규모 파업 가능성"], description: "중공업 산업단지." },
    { id: uid("r"), simulation_id: simId, name: "북부 산림주", type: "도", status: "안정", issues: ["인구 감소"], description: "임업·관광 중심." },
    { id: uid("r"), simulation_id: simId, name: "서부 자치주", type: "자치주", status: "안정", issues: ["지방 분권 요구"], description: "독립성이 강한 자치 의회 보유." },
  ];
  const diplomacy: DiplomaticRelation[] = [
    { id: uid("d"), simulation_id: simId, target_name: "캘런 연방 (동맹국)", relation_score: 72, status: "동맹", tension_level: 18, notes: "군사동맹 유지. 주둔 비용 협상 진행중." },
    { id: uid("d"), simulation_id: simId, target_name: "자린 (이웃 강대국)", relation_score: -22, status: "긴장", tension_level: 68, notes: "국경 분쟁 + 사이버 공격 빈도 증가." },
    { id: uid("d"), simulation_id: simId, target_name: "메리타 (경제대국)", relation_score: 35, status: "우호", tension_level: 20, notes: "최대 무역상대국. 정치적 거리감." },
    { id: uid("d"), simulation_id: simId, target_name: "UNFC", relation_score: 25, status: "중립", tension_level: 10, notes: "다자기구 협력 회원국." },
  ];
  const events: EventLog[] = [
    { id: uid("e"), simulation_id: simId, date_label: "2032년 3월 8일", title: "야당, 추경 예산 반대 성명", content: "민주진보당이 정부 추경안에 대한 전면 반대 입장을 발표.", importance: "보통", tags: ["정치", "예산"], created_at: now },
    { id: uid("e"), simulation_id: simId, date_label: "2032년 3월 10일", title: "자린 국경 부근 군사훈련 통보", content: "자린이 국경 50km 이내에서 대규모 군사훈련을 사전 통보.", importance: "높음", tags: ["외교", "군사"], created_at: now },
    { id: uid("e"), simulation_id: simId, date_label: "2032년 3월 11일", title: "청년실업률 9.4% 기록", content: "통계청 발표. 6개월 연속 상승.", importance: "보통", tags: ["경제", "사회"], created_at: now },
  ];
  const messages: ChatMessage[] = [
    {
      id: uid("m"),
      simulation_id: simId,
      role: "assistant",
      content: `## 시뮬레이션 시작 — 가상공화국 2032\n\n대통령님, 임기 6개월차 보고드립니다.\n\n- **지지율 42%** — 임기 초 대비 -7pt\n- **여소야대 의회** — 추경 협상 교착\n- **자린 국경 도발** — 외교부·국방부 합동 회의 필요\n- **청년실업 9.4%** — 5월 청년 정책 패키지 발표 예정\n\n무엇부터 시작하시겠습니까? 좌측 패널의 현재 수치와 상단 사건 로그를 참고하세요.`,
      mode: null,
      output_length: null,
      credit_cost: 0,
      created_at: now,
    },
  ];

  return { simulation, note, world, factions, characters, regions, diplomacy, events, messages };
}
