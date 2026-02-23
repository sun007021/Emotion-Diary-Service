# 감정 일기 서비스 (Emotion Diary Service) - 프론트엔드

## 프로젝트 개요

대화형 인터페이스를 통해 하루의 감정과 경험을 기록하고, 감정 흐름을 인식하도록 돕는 감정 일기 서비스의 **React 웹 앱 프론트엔드**.

AI 캐릭터 **이음이**와 대화하며 일기를 작성하고, 감정을 기록하고, 캘린더와 통계로 감정 패턴을 확인할 수 있다.

---

## 기술 스택

- **프레임워크**: React 18 + TypeScript
- **빌드 도구**: Vite (포트 3000)
- **스타일링**: Tailwind CSS
- **UI 컴포넌트**: Radix UI + shadcn/ui 패턴
- **차트**: Recharts
- **폼**: React Hook Form
- **아이콘**: Lucide React
- **테마**: next-themes

### 주요 명령어

```bash
npm i          # 의존성 설치
npm run dev    # 개발 서버 실행 (localhost:3000)
npm run build  # 프로덕션 빌드 (output: build/)
```

---

## 핵심 기능

### 1. AI 채팅 일기 (ChatDiary)
- 이음이(AI 캐릭터)와 대화하며 하루를 기록
- 타이핑 및 음성 입력 지원 (네이버 클로바 STT/TTS)
- 하루 1개 일기 기준으로 저장
- 임시 저장 기능 포함

### 2. 감정 기록
- 사용자가 직접 감정 선택 (AI 자동 분석 없음, MVP 범위)
- 하루 만족도 입력 (숫자 스케일)
- 감정 이모지로 시각화

### 3. 캘린더 시각화 (CalendarView)
- 월별 캘린더에 날짜별 감정 이모지 표시
- 날짜 클릭 시 DiaryDetail 모달로 상세 조회

### 4. 인사이트 (Insights)
- 일일 인사이트 및 행동 팁 제공
- 주간 리포트로 감정 패턴 요약

### 5. 통계 (Statistics)
- 감정별 빈도 통계 (주간/월간)
- 만족도 평균 차트

### 6. 보상 시스템 (RewardSystem)
- 연속 일기 작성 시 이음이 아이템 획득 (간식/장난감)
- 인벤토리 페이지에서 보유 아이템 확인
- 레벨 시스템 (10일마다 레벨업)

---

## 프로젝트 구조

```
src/
├── App.tsx                  # 루트 컴포넌트, 페이지 라우팅 (useState 기반)
├── main.tsx                 # 엔트리포인트
├── index.css                # 전역 스타일 + Tailwind
├── components/
│   ├── Home.tsx             # 홈 화면
│   ├── ChatDiary.tsx        # AI 대화 일기 작성
│   ├── CalendarView.tsx     # 월별 캘린더
│   ├── Statistics.tsx       # 통계 화면
│   ├── Insights.tsx         # 인사이트 화면
│   ├── InventoryPage.tsx    # 보상 인벤토리
│   ├── BottomNav.tsx        # 하단 탭 네비게이션
│   ├── DiaryDetail.tsx      # 일기 상세 모달
│   ├── RewardModal.tsx      # 보상 획득 모달
│   ├── EumiCharacter.tsx    # 이음이 캐릭터 컴포넌트
│   ├── ui/                  # shadcn/ui 기반 공통 컴포넌트
│   └── figma/               # Figma에서 import된 컴포넌트
├── config/
│   └── api.ts               # API 엔드포인트 설정, USE_MOCK_DATA 플래그
├── utils/
│   ├── api.ts               # API 호출 함수 (diaryApi, emotionApi, insightApi, voiceApi, chatApi)
│   ├── mockData.ts          # 개발용 Mock 데이터
│   └── rewardSystem.ts      # 보상 시스템 로직 (localStorage 기반)
├── assets/                  # 이미지 에셋
├── styles/                  # 추가 스타일
└── guidelines/
    └── Guidelines.md        # 디자인 가이드라인
```

### 페이지 라우팅

현재 React Router 없이 `App.tsx`의 `useState`로 페이지 전환을 관리한다.

```
Page = 'home' | 'diary' | 'calendar' | 'statistics' | 'insights' | 'inventory'
```

---

## API 연동

### Mock 모드 (현재 기본값)
`src/config/api.ts`의 `USE_MOCK_DATA = true` 상태.
백엔드 연결 전까지 모든 API 호출은 `mockData.ts`의 데이터를 반환한다.

### 실제 백엔드 연결 시
1. `src/config/api.ts`에서 `BASE_URL`을 실제 서버 주소로 변경
2. `USE_MOCK_DATA = false`로 변경

### API 엔드포인트 구조

| 기능 | 엔드포인트 |
|------|-----------|
| 일기 생성 | `POST /api/diary/create` |
| 일기 목록 (월별) | `GET /api/diary/list?year=&month=` |
| 일기 상세 | `GET /api/diary/:id` |
| 일기 삭제 | `DELETE /api/diary/:id` |
| 임시 저장 | `POST /api/diary/temp-save` |
| 임시 불러오기 | `GET /api/diary/temp-load` |
| 감정 업데이트 | `POST /api/emotion/update` |
| 감정 통계 | `GET /api/emotion/stats?period=` |
| 일일 인사이트 | `GET /api/insight/daily?date=` |
| 주간 리포트 | `GET /api/insight/weekly` |
| STT (음성→텍스트) | `POST /api/voice/stt` |
| TTS (텍스트→음성) | `POST /api/voice/tts` |
| AI 채팅 | `POST /api/chat/send` |

음성 기능은 **네이버 클로바 API**를 백엔드에서 프록시하여 사용한다.

---

## 데이터 모델

### DiaryEntry
```typescript
interface DiaryEntry {
  id: string;
  date: string;          // ISO 날짜
  content: string;       // 요약 일기 내용
  emotions: string[];    // 선택된 감정 목록
  satisfaction: number;  // 하루 만족도
  chatLog?: ChatMessage[];
  createdAt: string;
}
```

### ChatMessage
```typescript
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
```

---

## 보상 시스템

- 연속 일기 작성(streak) 기준으로 보상 지급
- 진행도는 `localStorage`의 `eumi_progress` 키에 저장
- 보상 아이템: 츄르(간식), 털실 공, 쥐 인형, 깃털 장난감 등 이음이 테마

| 연속 일수 | 보상 |
|---------|------|
| 3일 | 츄르 (참치맛) |
| 5일 | 털실 공 |
| 7일 | 츄르 (연어맛) |
| 10일 | 쥐 인형 |
| 14일 | 깃털 장난감 |
| 21일 | 프리미엄 츄르 세트 |

---

## 디자인 규칙

- 배경 기본 색상: `#FAF8F5` (따뜻한 오프화이트)
- 레이아웃: `h-screen flex flex-col` 구조, 하단 탭 네비게이션 고정
- 메인 콘텐츠 영역: `flex-1 overflow-hidden pb-16` (BottomNav 높이 확보)
- 절대 위치(absolute)는 필요한 경우에만 사용, 기본은 flexbox/grid
- 하단 네비게이션은 최대 5개 항목 유지
- 반응형 모바일 우선 디자인 (웹 앱이지만 모바일 뷰 기준)

---

## MVP 범위 및 제약사항

- 감정 분석 AI 없음 → 사용자가 직접 감정 선택
- AI 채팅은 네이버 클로바 API 활용 (백엔드 프록시)
- 인증/로그인 기능은 MVP 제외
- AI 스피커 및 음성 인터페이스 확장을 고려한 구조로 설계

---

## Figma 원본

원본 디자인: https://www.figma.com/design/Z1XApMESfongrM9zZpLCP1/Emotion-Diary-Service
