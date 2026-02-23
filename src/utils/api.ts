// API 호출 유틸리티 함수
import { API_CONFIG } from '../config/api';
import { mockDailyInsight, mockWeeklyReport, mockEmotionStats } from './mockData';

// ─── 백엔드 응답 타입 ───────────────────────────────────────────────────────────

export interface BackendChatMessage {
  role: string;
  content: string;
  created_at: string;
}

export interface ChatSessionResponse {
  id: string;
  session_date: string;
  messages: BackendChatMessage[];
  is_finalized: boolean;
  user_message_count: number;
  should_suggest_finalize: boolean;
  created_at: string;
}

export interface SendMessageResponse {
  user_message: BackendChatMessage;
  ai_message: BackendChatMessage;
  should_suggest_finalize: boolean;
  diary?: DiaryResponse;
}

export interface DiaryResponse {
  id: string;
  diary_date: string;
  title: string;
  content: string;
  emotion: string;
  satisfaction: number;
  chat_session_id: string | null;
  created_at: string;
}

// ─── 프론트 내부 타입 (기존 컴포넌트 호환) ────────────────────────────────────

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface EmotionStats {
  period: 'week' | 'month';
  emotions: { name: string; count: number; emoji: string }[];
  satisfactionAvg: number;
  totalDays: number;
}

export interface DailyInsight {
  date: string;
  insight: string;
  tip: string;
}

export interface WeeklyReport {
  startDate: string;
  endDate: string;
  summary: string;
  topEmotions: string[];
  avgSatisfaction: number;
  tips: string[];
}

// 기존 타입 별칭 유지 (DiaryDetail 등 호환)
export type DiaryEntry = DiaryResponse;
export type Diary = DiaryResponse;

// ─── 헬퍼 ──────────────────────────────────────────────────────────────────────

export function toFrontendMessage(msg: BackendChatMessage, index: number): ChatMessage {
  return {
    id: `msg-${index}`,
    role: msg.role as 'user' | 'assistant',
    content: msg.content,
    timestamp: msg.created_at,
  };
}

async function apiCall<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

// ─── 채팅 API ──────────────────────────────────────────────────────────────────

export const chatApi = {
  // 오늘의 세션 시작 또는 기존 세션 재개
  async startSession(): Promise<ChatSessionResponse> {
    return apiCall<ChatSessionResponse>(API_CONFIG.ENDPOINTS.CHAT_SESSION_START, {
      method: 'POST',
    });
  },

  // 세션 + 메시지 히스토리 조회
  async getSession(sessionId: string): Promise<ChatSessionResponse> {
    return apiCall<ChatSessionResponse>(
      API_CONFIG.ENDPOINTS.CHAT_SESSION_GET.replace(':id', sessionId)
    );
  },

  // 메시지 전송 + AI 응답 수신
  async sendMessage(sessionId: string, content: string): Promise<SendMessageResponse> {
    return apiCall<SendMessageResponse>(
      API_CONFIG.ENDPOINTS.CHAT_MESSAGE_SEND.replace(':id', sessionId),
      {
        method: 'POST',
        body: JSON.stringify({ content }),
      }
    );
  },

  // TTS (mock 유지)
  async textToSpeech(text: string): Promise<Blob> {
    return Promise.resolve(new Blob([], { type: 'audio/mp3' }));
  },

  // STT (mock 유지)
  async speechToText(audioBlob: Blob): Promise<string> {
    return Promise.resolve('오늘 하루는 정말 좋았어요');
  },
};

// ─── 일기 API ──────────────────────────────────────────────────────────────────

export const diaryApi = {
  // 채팅 기반 일기 자동 생성
  async finalize(sessionId: string): Promise<DiaryResponse> {
    return apiCall<DiaryResponse>(
      API_CONFIG.ENDPOINTS.DIARY_FINALIZE.replace(':session_id', sessionId),
      { method: 'POST' }
    );
  },

  // 일기 목록 (offset/limit 페이지네이션)
  async getList(offset = 0, limit = 20): Promise<DiaryResponse[]> {
    return apiCall<DiaryResponse[]>(
      `${API_CONFIG.ENDPOINTS.DIARY_LIST}?offset=${offset}&limit=${limit}`
    );
  },

  // 날짜별 일기 조회 (YYYY-MM-DD), 없으면 null 반환
  async getByDate(dateStr: string): Promise<DiaryResponse | null> {
    try {
      return await apiCall<DiaryResponse>(
        API_CONFIG.ENDPOINTS.DIARY_BY_DATE.replace(':date', dateStr)
      );
    } catch (error: any) {
      if (error.message?.includes('404')) return null;
      throw error;
    }
  },

  // 일기 삭제 (미구현 - 추후 대응)
  async delete(id: string): Promise<void> {
    return Promise.resolve();
  },
};

// ─── 감정 API (mock 유지) ──────────────────────────────────────────────────────

export const emotionApi = {
  async getStats(period: 'week' | 'month'): Promise<EmotionStats> {
    return Promise.resolve(mockEmotionStats);
  },
};

// ─── 인사이트 API (mock 유지) ──────────────────────────────────────────────────

export const insightApi = {
  async getDaily(date: string): Promise<DailyInsight> {
    return Promise.resolve(mockDailyInsight);
  },

  async getWeekly(): Promise<WeeklyReport> {
    return Promise.resolve(mockWeeklyReport);
  },
};

// ─── 음성 API (mock 유지) ──────────────────────────────────────────────────────

export const voiceApi = {
  async speechToText(audioBlob: Blob): Promise<string> {
    return Promise.resolve('오늘 하루는 정말 좋았어요');
  },

  async textToSpeech(text: string): Promise<Blob> {
    return Promise.resolve(new Blob([], { type: 'audio/mp3' }));
  },
};
