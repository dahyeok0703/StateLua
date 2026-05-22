# StateLua by PeixeLua

> 유저노트 기반 AI 국가 운영 시뮬레이션 챗봇

StateLua는 사용자가 직접 작성한 긴 유저노트를 세계관의 최상위 규칙으로 삼아,
AI가 대통령·총리·국왕·황제·독재자 등 다양한 지도자 역할로 국가 운영 시뮬레이션
대화를 진행하는 챗봇 웹서비스입니다.

**StateLua는 턴제 게임이 아닙니다.** "다음 턴" 버튼이 아니라, AI 챗봇과의
자유 대화로 정치·경제·외교·군사·여론을 시뮬레이션합니다.

---

## 빠르게 실행하기

```bash
npm install
npm run dev
```

- 기본 주소: http://localhost:3000
- **API 키가 없어도 동작합니다** — 자동으로 Mock AI Provider로 폴백합니다.
- 환경변수를 설정하면 자동으로 실제 OpenAI / Anthropic 모델로 전환됩니다.

```bash
cp .env.example .env.local
# 원하는 키만 채워도 됩니다.
```

---

## 환경변수

| 변수 | 설명 |
| --- | --- |
| `OPENAI_API_KEY` | OpenAI API 키. 없으면 Mock으로 폴백. |
| `ANTHROPIC_API_KEY` | Anthropic Claude API 키. 없으면 Mock으로 폴백. |
| `NEXT_PUBLIC_SUPABASE_URL` | (선택) 추후 DB 연동. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (선택) |
| `SUPABASE_SERVICE_ROLE_KEY` | (선택, 서버 전용) |
| `NEXT_PUBLIC_APP_URL` | 배포 URL. |

> 모든 AI 호출은 서버 라우트(`/app/api/*`)에서만 발생합니다. 클라이언트에 키가 노출되지 않습니다.

---

## 주요 기능

### 1. 유저노트 기반 세계관
- 50,000자 이상도 자유롭게 저장 (저장 자체는 무료)
- AI가 실제 대화에 반영하는 **활성 유저노트 범위**만 크레딧으로 조절
- 기본 1,000자 무료, 추가 2,000자당 15C

### 2. 세계관 분석
유저노트를 분석해 다음을 자동 추출합니다.
- 국가 기본 정보, 지도자 정보
- 정당/파벌 DB
- 주요 인물 DB
- 지역 DB
- 외교 관계 DB
- 초기 수치 상태
- 잠재 위기 목록

| 깊이 | 비용 |
| --- | --- |
| 기본 분석 | 75C |
| 상세 분석 | 175C |
| 초상세 분석 | 350C |

### 3. 대화 모드 + 출력량
사용자에게는 모델명을 노출하지 않으며, 내부적으로 적절한 모델로 라우팅됩니다.

| 모드 | 기본 비용 | 내부 모델 (라우팅 표) |
| --- | --- | --- |
| 빠른 대화 | 15C | OpenAI nano 계열 |
| 기본 시뮬 | 35C | OpenAI mini 계열 |
| 상세 시뮬 | 75C | OpenAI mini + DB nano |
| 고급 시뮬 | 150C | Claude Sonnet |
| 마스터 시뮬 | 300C | Claude Opus |

| 출력량 | 배율 |
| --- | --- |
| 짧게 | x0.7 |
| 기본 | x1.0 |
| 길게 | x1.8 |
| 초장문 | x3.0 |
| 최대 출력 | x5.0 |

**최종 비용 = 모드 기본 비용 × 출력량 배율 (올림)**

예시:
- 기본 시뮬 × 기본 = 35C
- 상세 시뮬 × 길게 = 135C
- 고급 시뮬 × 초장문 = 450C
- 마스터 시뮬 × 최대 출력 = 1,500C

### 4. 크레딧 (루아 크레딧 / 약칭 C)
구독제 없음. 충전식.

| 상품 | 가격 | 크레딧 |
| --- | --- | --- |
| 소형팩 | 3,900원 | 300C |
| 기본팩 | 9,900원 | 850C |
| 인기팩 | 19,900원 | 1,900C |
| 몰입팩 | 49,000원 | 5,200C |
| 헤비팩 | 99,000원 | 11,500C |

신규 가입 시 **2,000C 무료 지급**.

### 5. 자동 기억
AI 응답에는 보이는 메시지(`visible_reply`) 외에 내부 `memory_patch` 가 함께 옵니다.

```ts
{
  visible_reply: string;
  memory_patch: {
    new_events: [...],
    updated_characters: [...],
    updated_factions: [...],
    updated_regions: [...],
    updated_relations: [...],
    stat_changes: [{ key, delta, reason }],
    summary: string
  }
}
```

설정에서 자동 사건 로그 / 자동 DB 업데이트를 켜면 자동 반영됩니다.

---

## 디렉터리 구조

```
app/
  api/
    chat/route.ts        # 대화 API
    analyze/route.ts     # 세계관 분석 API
    health/route.ts      # Mock 모드 확인
  page.tsx               # 랜딩
  new/page.tsx           # 새 시뮬레이션
  sim/[id]/page.tsx      # 시뮬레이션 챗봇 페이지
  credits/page.tsx       # 크레딧/요금
  settings/page.tsx      # 설정
components/
  Header.tsx
  StatPanel.tsx
  StatBar.tsx
  ModeBar.tsx
  ChatBot.tsx
  SidePanels.tsx
  Markdown.tsx
lib/
  ai/
    providers/openai.ts
    providers/anthropic.ts
    providers/mock.ts
    router.ts            # 모드별 모델 라우팅
    prompt.ts            # 시스템 프롬프트 / 컨텍스트
    types.ts
  store.ts               # 클라이언트 사이드 영속화 (localStorage)
  credits.ts             # 비용 정책
  demo.ts                # 데모 시뮬레이션 시드
  types.ts               # 도메인 타입
  utils.ts
```

---

## 향후 연결 계획

### Supabase 연결
`lib/store.ts`는 동기 함수 형태로 구현되어 있어 그대로 Supabase 호출로 교체하기 쉽습니다.
타입은 `lib/types.ts` 정의를 그대로 테이블 스키마로 옮길 수 있습니다.

### 실제 결제 연결 (PortOne / Toss Payments)
`lib/credits.ts`의 `CREDIT_PACKS` 목록을 그대로 사용하고, `app/credits/page.tsx` 의
`mockCharge` 함수만 결제 SDK 호출로 교체합니다. payment provider interface로 분리하기
위해 별도 `lib/payments/` 디렉터리를 추가하는 것을 권장합니다.

### 실제 AI 응답 (JSON Structured Output)
현재 OpenAI/Anthropic 프로바이더는 텍스트만 받고, `memory_patch`는 Mock 추론으로
채웁니다. `lib/ai/providers/*.ts` 안에서 `response_format`(OpenAI) 또는
`tool_use`(Anthropic) 를 도입해 구조화된 응답으로 교체할 수 있게 인터페이스가 분리되어 있습니다.

---

## 디자인 노트

- Tailwind + shadcn 스타일을 흉내내는 자체 컴포넌트(외부 의존성 최소화)
- 다크 모드 기본, 전략실/대시보드 톤
- 데스크톱 사용성 우선 (시뮬 페이지는 3열 레이아웃)

---

## 안전·운영 메모

- AI는 항상 "시뮬레이션상 결과"임을 명시합니다.
- 현실 정치인 실명 단정, 특정 후보 홍보, 실제 범죄·폭력 실행 조언으로 보일 수 있는 출력을 회피합니다.
- 모든 정당명, 인물명은 가상의 이름을 사용합니다.

---

## 라이선스
프로젝트 단계 — 라이선스 미정.
