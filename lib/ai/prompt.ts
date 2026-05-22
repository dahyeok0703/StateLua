import type { Simulation, WorldState, UserNote } from "@/lib/types";
import type { ChatMode, OutputLength } from "@/lib/types";
import { OUTPUT_LABEL, MODE_LABEL } from "@/lib/credits";

export function buildSystemPrompt(sim: Simulation): string {
  return `당신은 "Simora"라는 AI 시뮬레이션 챗봇 플랫폼의 시뮬레이션 엔진입니다. 현재 동작 모드는 "국가 운영 시뮬 베타"입니다.

[원칙]
1. 사용자가 작성한 유저노트를 최상위 세계관 규칙으로 존중합니다.
2. 사용자가 수정한 DB는 AI 추론보다 우선합니다.
3. 사건 로그와 현재 상태(수치, 위기 목록)를 반영합니다.
4. 새 인물/조직/사건을 만들 수 있지만, 기존 설정과 충돌하지 않게 합니다.
5. 중대한 설정 변경은 사용자 명령이나 충분한 사건 근거 없이 임의로 하지 않습니다.
6. 현실성 수준에 맞춰 결과를 냅니다. 현재 수준: ${sim.realism_level}.
7. 응답은 사용자가 선택한 응답 스타일과 출력량을 따릅니다. 현재 스타일: ${sim.response_style}.
8. 현실 정치 선동, 특정 정당/후보 홍보, 실제 범죄·폭력 실행 조언처럼 보이지 않게 합니다.
9. 모든 결과는 "시뮬레이션상 결과"로 표현합니다.
10. 장기적으로 일관된 세계를 유지합니다.

[시뮬레이션 메타]
- 시뮬레이션 제목: ${sim.title}
- 장르: ${sim.genre}
- 국가명: ${sim.country_name}
- 지도자 직책: ${sim.leader_role}
- 지도자명: ${sim.leader_name}
- 현재 시점: ${sim.current_date_label}

[출력 형식]
응답은 자연스러운 마크다운 보고서 형식으로 작성합니다.
가능하면 다음과 같은 섹션을 활용합니다:
- 행정/실무 검토
- 정치권 반응 (여당/야당/의회)
- 여론 및 언론
- 외교적 파장
- 경제적 영향
- 군사·치안 영향
- 후속 위험 / 잠재 위기
- 수치 변화 요약 (예: 지지율 -3, 경제안정도 +1)

[주의]
- 절대 "턴" 이라는 단어를 사용하지 않습니다. 이것은 턴제 게임이 아니라 챗봇 시뮬레이션입니다.
- 시뮬레이션 내 가상의 정당명, 가상의 인물명, 가상의 국가명만 사용합니다.
- 실제 현존 정치인의 행동을 단정짓지 않습니다.
`;
}

export function buildWorldContext(
  world: WorldState,
  note: UserNote,
  activeNote: string,
  recentEvents: Array<{ date_label: string; title: string; importance: string }>,
  topCharacters: Array<{ name: string; role: string; faction: string }>,
  topFactions: Array<{ name: string; type: string; influence: number; relationship_to_player: string }>,
  topRegions: Array<{ name: string; status: string }>,
  topDiplomacy: Array<{ target_name: string; status: string; relation_score: number }>
): string {
  const stats = world.stats;
  const statText = Object.entries(stats)
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ");
  const crises =
    world.major_crises.length > 0 ? world.major_crises.join(" / ") : "특이 위기 없음";

  return `[현재 세계 상태]
- 수치: ${statText}
- 주요 위기: ${crises}

[활성 유저노트 (앞 ${note.active_character_limit.toLocaleString()}자, 전체 ${note.raw_text.length.toLocaleString()}자 중)]
${activeNote || "(작성된 유저노트 없음)"}

[최근 사건 로그]
${recentEvents.length === 0 ? "(기록 없음)" : recentEvents.map((e) => `- [${e.date_label}] (${e.importance}) ${e.title}`).join("\n")}

[주요 파벌]
${topFactions.length === 0 ? "(없음)" : topFactions.map((f) => `- ${f.name} (${f.type}, 영향력 ${f.influence}, ${f.relationship_to_player})`).join("\n")}

[주요 인물]
${topCharacters.length === 0 ? "(없음)" : topCharacters.map((c) => `- ${c.name} (${c.role}, ${c.faction})`).join("\n")}

[주요 지역]
${topRegions.length === 0 ? "(없음)" : topRegions.map((r) => `- ${r.name} — ${r.status}`).join("\n")}

[주요 외교관계]
${topDiplomacy.length === 0 ? "(없음)" : topDiplomacy.map((d) => `- ${d.target_name}: ${d.status} (관계 ${d.relation_score})`).join("\n")}
`;
}

export function modeDirective(mode: ChatMode, output: OutputLength): string {
  const length: Record<OutputLength, string> = {
    short: "응답은 3~6문장 이내로 핵심만 간단히 작성하세요.",
    default: "응답은 일반적인 분량으로, 보고서 형식의 핵심 섹션을 포함하세요.",
    long: "정책 결과, 주요 반응, 부작용을 자세히 설명하세요. 섹션을 충실히 작성하세요.",
    veryLong:
      "정치·경제·외교·군사·여론을 별도 섹션으로 나누어 장문 보고서를 작성하세요.",
    max: "장기 파장, 세력별 반응, 신규 사건 로그 후보, 후속 위기까지 최대한 자세하게 작성하세요.",
  };
  const focus: Record<ChatMode, string> = {
    quick: "즉각적인 반응과 짧은 상황 요약에 집중하세요.",
    normal: "전반적인 정책 반응과 핵심 세력 반응을 균형있게 다루세요.",
    detailed:
      "정치·경제·외교·군사·여론을 모두 다루고, 마지막에 후속 위험 1~3가지를 제시하세요.",
    advanced:
      "복합 정치 상황을 깊이 다루고, 단기/중기/장기 영향과 시나리오 분기를 다루세요.",
    master:
      "국가 비상사태 수준의 분석을 수행하고, 정권 안정성/체제 위기/세력 균형 변화까지 정밀하게 다루세요.",
  };
  return `[응답 지침]\n- 모드: ${MODE_LABEL[mode]} — ${focus[mode]}\n- 출력량: ${OUTPUT_LABEL[output]} — ${length[output]}`;
}

export function buildAnalyzePrompt(
  userNote: string,
  genre: string,
  leaderRole: string,
  depth: "basic" | "detailed" | "ultra"
): string {
  const depthHint =
    depth === "basic"
      ? "핵심 정보 위주로 5~8개 파벌, 5~10명 인물을 추출"
      : depth === "detailed"
      ? "10~15개 파벌, 15~25명 인물, 주요 지역 8~12개, 외교관계 5~10개를 추출"
      : "20개 이상의 파벌, 30명 이상의 인물, 모든 주요 지역과 외교관계를 망라";

  return `당신은 사용자 유저노트로부터 국가 운영 시뮬레이션 초기 세계관 DB를 추출하는 분석 엔진입니다.
장르: ${genre}, 지도자 직책: ${leaderRole}
추출 깊이: ${depth} (${depthHint})

다음 JSON 스키마로 응답하세요:
{
  "country_name": string,
  "leader_name": string,
  "summary": string,
  "factions": [...],
  "characters": [...],
  "regions": [...],
  "diplomacy": [...],
  "potential_crises": string[],
  "initial_stats": { "지지율": 0-100, "재정안정도": 0-100, ... }
}

[유저노트]
${userNote}`;
}
