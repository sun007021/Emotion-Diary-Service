// API 설정 파일
export const API_CONFIG = {
  BASE_URL: '',
  ENDPOINTS: {
    CHAT_SESSION_START: '/api/v1/chat/sessions',
    CHAT_SESSION_GET: '/api/v1/chat/sessions/:id',
    CHAT_MESSAGE_SEND: '/api/v1/chat/sessions/:id/messages',
    DIARY_FINALIZE: '/api/v1/diaries/:session_id/finalize',
    DIARY_LIST: '/api/v1/diaries',
    DIARY_BY_DATE: '/api/v1/diaries/:date',
  }
};
