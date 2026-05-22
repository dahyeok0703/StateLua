# Simora by PeixeLua

> AI 시뮬레이션 챗봇 플랫폼 · 현재는 국가 운영 시뮬 베타 제공

Simora(시모라)는 PeixeLua의 AI 시뮬레이션 챗봇 플랫폼입니다. 사용자는 유저노트로
세계관·인물·규칙·상황을 설정하고, AI 챗봇과 자유롭게 대화하면서 장기 시뮬레이션을
이어갑니다. AI는 사건 로그, 인물 관계, 세계 상태를 기억하며 다음 응답을 만듭니다.

이번 MVP는 **국가 운영 시뮬 베타**만 실제로 동작합니다. 무협 / 판타지 / 축구선수 /
인생 / 기업 운영 / 대체역사 / 자유 시뮬은 카테고리로 노출만 되고 Coming Soon 상태입니다.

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

## 정체성

- **Simora는 게임이 아니라 AI 시뮬레이션 챗봇앱입니다.**
- "다음 턴" 같은 턴제 UI를 쓰지 않습니다. 모든 진행은 채팅창에서 대화로 이뤄집니다.
- 국가 운영은 Simora 안에 들어있는 **첫 번째 챗봇 카테고리**입니다.

---

## 크레딧 정책

구독제 없음. 충전식. 단위: **루아 크레딧 (C)**.

### 충전 상품

| 상품 | 가격 | 크레딧 |
| --- | --- | --- |
| 소형팩 | 3,900원 | 300C |
| 기본팩 | 9,900원 | 850C |
| 인기팩 | 19,900원 | 1,900C |
| 몰입팩 | 49,000원 | 5,200C |
| 헤비팩 | 99,000원 | 11,500C |

신규 가입 시 **2,000C 무료 지급**.

### 대화 모드 (API 원가 기준 약 50%대 마진 목표)

사용자에게는 모델명을 노출하지 않으며, 내부적으로 적절한 모델로 라우팅됩니다.

| 모드 | 기본 비용 | 내부 모델 라우팅 |
| --- | --- | --- |
| 빠른 대화 | 3C | OpenAI nano 계열 |
| 기본 시뮬 | 8C | OpenAI mini 계열 |
| 상세 시뮬 | 18C | OpenAI mini + DB 정리용 저가 모델 |
| 고급 시뮬 | 70C | Claude Sonnet |
| 마스터 시뮬 | 150C | Claude Opus |

### 출력량 배율

| 출력량 | 배율 |
| --- | --- |
| 짧게 | x0.7 |
| 기본 | x1.0 |
| 길게 | x1.5 |
| 초장문 | x2.3 |
| 최대 출력 | x3.5 |

**최종 비용 = 모드 기본 비용 × 출력량 배율 (올림)**

### 최종 소모표

| | 짧게 | 기본 | 길게 | 초장문 | 최대 출력 |
| --- | --- | --- | --- | --- | --- |
| 빠른 대화 | 3C | 3C | 5C | 7C | 11C |
| 기본 시뮬 | 6C | 8C | 12C | 19C | 28C |
| 상세 시뮬 | 13C | 18C | 27C | 42C | 63C |
| 고급 시뮬 | 49C | 70C | 105C | 161C | 245C |
| 마스터 시뮬 | 105C | 150C | 225C | 345C | 525C |

### 유저노트 / 분석 비용

- 저장은 무료
- 기본 활성 유저노트: **2,000자 무료**
- 추가 활성 반영: **5,000자당 10C**
- 기본 세계관 분석: 30C
- 상세 세계관 분석: 80C
- 초상세 세계관 분석: 160C
- 정합성 검사: 80C

---

## 자동 기억 (memory patch)

AI 응답에는 사용자에게 보이는 메시지 외에 내부 `memory_patch` 가 함께 옵니다.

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

## 페이지

| 경로 | 설명 |
| --- | --- |
| `/` | 랜딩 — Simora 소개 + 카드 5종 |
| `/chatbots` | 시뮬 챗봇 카테고리 갤러리 (국가 운영 BETA · 나머지 Coming Soon) |
| `/new` | 새 시뮬레이션 챗봇 만들기 (국가 운영 베타) |
| `/my` | 내 시뮬레이션 목록 |
| `/sim/[id]` | 시뮬레이션 챗봇 대화 페이지 |
| `/credits` | 루아 크레딧 충전 / 사용 내역 |
| `/settings` | 기본 모드 / 출력량 / 자동 기억 |
| `/api/chat` | 서버 전용 채팅 라우트 |
| `/api/analyze` | 서버 전용 세계관 분석 라우트 |
| `/api/health` | Mock 모드 여부 확인 |

---

## 디렉터리 구조

```
app/
  api/{chat,analyze,health}/route.ts
  chatbots/page.tsx       # 시뮬 챗봇 갤러리
  credits/page.tsx
  my/page.tsx             # 내 시뮬레이션
  new/page.tsx
  settings/page.tsx
  sim/[id]/page.tsx
  page.tsx                # 랜딩
components/
  ChatBot.tsx
  Header.tsx
  Markdown.tsx
  ModeBar.tsx
  SidePanels.tsx
  StatBar.tsx
  StatPanel.tsx
lib/
  ai/
    providers/{openai,anthropic,mock}.ts
    router.ts             # 모드별 모델 라우팅
    prompt.ts
    types.ts
  store.ts                # 클라이언트 store (Supabase 교체 가능)
  credits.ts              # 비용 정책
  demo.ts                 # 데모 시뮬레이션 시드
  types.ts                # 도메인 타입
  utils.ts
```

---

## 향후 확장

### Supabase 연결
`lib/store.ts`의 동기 함수를 Supabase async 호출로 교체. 타입은 `lib/types.ts`에서 그대로 사용.

### 실제 결제 연결 (PortOne / Toss Payments)
`CREDIT_PACKS`는 그대로 사용. `app/credits/page.tsx` 의 `mockCharge`를 결제 SDK
호출로 교체. `lib/payments/` 디렉터리로 provider 인터페이스를 분리하는 것을 권장.

### 실제 AI 응답 (JSON Structured Output)
`lib/ai/providers/openai.ts` / `anthropic.ts` 에서 `response_format` 또는 `tool_use` 로
교체하면 `memory_patch`까지 실제 모델이 생성하게 됩니다.

### 새 시뮬 챗봇 카테고리 추가
`app/chatbots/page.tsx`의 카테고리 목록과 `app/new/page.tsx`의 `CATEGORIES`에 추가
후, 해당 카테고리에 맞는 도메인 타입을 `lib/types.ts`에 확장하고 새 `WorldState`
시드 / 시스템 프롬프트를 만듭니다. 국가 운영 시뮬 흐름이 그대로 청사진이 됩니다.

---

## 안전·운영 메모

- AI는 항상 "시뮬레이션상 결과"임을 명시합니다.
- 현실 정치인 실명 단정, 특정 후보 홍보, 실제 범죄·폭력 실행 조언으로 보일 수 있는 출력을 회피합니다.
- 모든 정당명, 인물명은 가상의 이름을 사용합니다.

---

## 라이선스
프로젝트 단계 — 라이선스 미정.
