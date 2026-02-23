import { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { chatApi, diaryApi, toFrontendMessage, ChatMessage, DiaryResponse } from '../utils/api';
import { EMOTIONS } from '../utils/mockData';
import { updateProgressOnDiary } from '../utils/rewardSystem';

interface ChatDiaryProps {
  onComplete: () => void;
}

export function ChatDiary({ onComplete }: ChatDiaryProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTTSEnabled, setIsTTSEnabled] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [shouldSuggestFinalize, setShouldSuggestFinalize] = useState(false);
  const [finalizedDiary, setFinalizedDiary] = useState<DiaryResponse | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // 세션 시작 (마운트 시)
  useEffect(() => {
    initSession();
  }, []);

  // 자동 스크롤
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // TTS 재생
  const playTTS = async (text: string) => {
    if (!isTTSEnabled) return;
    try {
      const audioBlob = await chatApi.textToSpeech(text);
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.play();
    } catch (error) {
      console.error('TTS error:', error);
    }
  };

  // 세션 초기화 - 오늘의 세션 시작 또는 재개
  const initSession = async () => {
    setIsLoading(true);
    try {
      const session = await chatApi.startSession();
      setSessionId(session.id);
      setShouldSuggestFinalize(session.should_suggest_finalize);

      if (session.is_finalized) {
        // 이미 완료된 세션 - 일기 날짜로 조회
        const diary = await diaryApi.getByDate(session.session_date);
        if (diary) setFinalizedDiary(diary);
      }

      // 기존 메시지 복원
      if (session.messages.length > 0) {
        setMessages(session.messages.map(toFrontendMessage));
      }
    } catch (error) {
      console.error('Failed to start session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 메시지 전송
  const handleSend = async () => {
    if (!input.trim() || !sessionId || isLoading) return;

    const userContent = input.trim();
    setInput('');
    setIsLoading(true);

    // 낙관적 업데이트: 사용자 메시지 즉시 표시
    const optimisticUser: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: userContent,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimisticUser]);

    try {
      const response = await chatApi.sendMessage(sessionId, userContent);

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: response.ai_message.content,
        timestamp: response.ai_message.created_at,
      };
      setMessages(prev => [...prev, aiMsg]);
      setShouldSuggestFinalize(response.should_suggest_finalize);
      playTTS(response.ai_message.content);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 음성 녹음 시작
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        try {
          const text = await chatApi.speechToText(audioBlob);
          setInput(text);
        } catch (error) {
          console.error('STT error:', error);
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Recording error:', error);
      alert('마이크 접근 권한이 필요합니다.');
    }
  };

  // 음성 녹음 중지
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // 일기 완성 (finalize)
  const handleFinalize = async () => {
    if (!sessionId) return;
    setIsCompleting(true);
    try {
      const diary = await diaryApi.finalize(sessionId);
      setFinalizedDiary(diary);
      updateProgressOnDiary();
    } catch (error) {
      console.error('Failed to finalize diary:', error);
      alert('일기 생성에 실패했습니다.');
    } finally {
      setIsCompleting(false);
    }
  };

  // 감정 이모지 가져오기
  const getEmotionEmoji = (emotionName: string) => {
    const emotion = EMOTIONS.find((e) => e.name === emotionName);
    return emotion?.emoji || '📝';
  };

  // ─── 완료 화면 ────────────────────────────────────────────────────────────────
  if (finalizedDiary) {
    return (
      <div className="flex flex-col h-[calc(100vh-4rem)] max-w-lg mx-auto bg-[#FAF8F5]">
        <div className="bg-white/80 backdrop-blur-sm border-b border-[rgba(0,0,0,0.06)] px-4 py-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#FFB4B4] to-[#FFDEB4] rounded-full flex items-center justify-center text-xl shadow-sm">
            🤗
          </div>
          <div>
            <h1 className="font-semibold text-[#4A4A4A]">오늘의 일기 완성!</h1>
            <p className="text-xs text-[#8A8A8A]">이음이가 일기를 정리해줬어요</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-[2rem] p-6 shadow-md space-y-5">
            {/* 제목 */}
            <div>
              <h2 className="font-bold text-lg text-[#4A4A4A]">{finalizedDiary.title}</h2>
              <p className="text-xs text-[#8A8A8A] mt-1">{finalizedDiary.diary_date}</p>
            </div>

            {/* 감정 */}
            <div>
              <h3 className="text-sm font-medium text-[#8A8A8A] mb-2">오늘의 감정</h3>
              <span className="px-4 py-2 bg-[#FFB4B4]/20 text-[#4A4A4A] rounded-full text-sm">
                {getEmotionEmoji(finalizedDiary.emotion)} {finalizedDiary.emotion}
              </span>
            </div>

            {/* 만족도 */}
            <div>
              <h3 className="text-sm font-medium text-[#8A8A8A] mb-2">
                하루 만족도 {finalizedDiary.satisfaction}점
              </h3>
              <div className="flex-1 bg-[#F5F3F0] rounded-full h-3 overflow-hidden">
                <div
                  className="bg-[#FFB4B4] h-full rounded-full"
                  style={{ width: `${finalizedDiary.satisfaction}%` }}
                />
              </div>
            </div>

            {/* 내용 */}
            <div>
              <h3 className="text-sm font-medium text-[#8A8A8A] mb-2">일기 내용</h3>
              <p className="text-[#4A4A4A] leading-relaxed whitespace-pre-wrap text-sm">
                {finalizedDiary.content}
              </p>
            </div>
          </div>

          <button
            onClick={onComplete}
            className="w-full bg-gradient-to-r from-[#FFB4B4] to-[#FFDEB4] text-[#4A4A4A] py-4 rounded-[1.25rem] font-semibold hover:shadow-md transition-all shadow-sm"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  // ─── 채팅 화면 ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-lg mx-auto bg-[#FAF8F5]">
      {/* 헤더 */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-[rgba(0,0,0,0.06)] px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#FFB4B4] to-[#FFDEB4] rounded-full flex items-center justify-center text-xl shadow-sm">
            🤗
          </div>
          <div>
            <h1 className="font-semibold text-[#4A4A4A]">이음이와 대화하기</h1>
            <p className="text-xs text-[#8A8A8A]">편하게 하루를 이야기해주세요</p>
          </div>
        </div>
        <button
          onClick={() => setIsTTSEnabled(!isTTSEnabled)}
          className="p-2 hover:bg-[#F5F3F0] rounded-full transition-colors"
        >
          {isTTSEnabled ? (
            <Volume2 className="w-5 h-5 text-[#4A4A4A]" />
          ) : (
            <VolumeX className="w-5 h-5 text-[#8A8A8A]" />
          )}
        </button>
      </div>

      {/* 채팅 메시지 */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {isLoading && messages.length === 0 && (
          <div className="flex justify-center py-8">
            <p className="text-sm text-[#8A8A8A]">이음이를 불러오는 중...</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 bg-gradient-to-br from-[#FFB4B4] to-[#FFDEB4] rounded-full flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                🤗
              </div>
            )}
            <div
              className={`max-w-[75%] px-4 py-3 rounded-[1.25rem] ${
                message.role === 'user'
                  ? 'bg-[#FFB4B4] text-[#4A4A4A] shadow-sm'
                  : 'bg-white/80 backdrop-blur-sm text-[#4A4A4A] shadow-sm'
              }`}
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
            </div>
          </div>
        ))}

        {/* AI 응답 대기 중 표시 */}
        {isLoading && messages.length > 0 && (
          <div className="flex gap-2 justify-start">
            <div className="w-8 h-8 bg-gradient-to-br from-[#FFB4B4] to-[#FFDEB4] rounded-full flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
              🤗
            </div>
            <div className="px-4 py-3 rounded-[1.25rem] bg-white/80 backdrop-blur-sm shadow-sm">
              <p className="text-sm text-[#8A8A8A]">이음이가 생각 중이에요...</p>
            </div>
          </div>
        )}

        {/* 일기 완성 버튼 */}
        {shouldSuggestFinalize && !isLoading && (
          <div className="flex justify-center py-2">
            <button
              onClick={handleFinalize}
              disabled={isCompleting}
              className="bg-gradient-to-r from-[#FFB4B4] to-[#FFDEB4] text-[#4A4A4A] px-6 py-3 rounded-[1.25rem] font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
            >
              {isCompleting ? '일기 만드는 중...' : '✨ 일기 완성하기'}
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 입력 영역 */}
      <div className="bg-white/80 backdrop-blur-sm border-t border-[rgba(0,0,0,0.06)] px-4 py-4">
        <div className="flex items-end gap-2">
          <div className="flex-1 bg-[#F5F3F0] rounded-[1.5rem] px-4 py-3 shadow-sm">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="이음이에게 메시지 보내기..."
              rows={1}
              className="w-full bg-transparent resize-none focus:outline-none text-[#4A4A4A] placeholder:text-[#8A8A8A]"
            />
          </div>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-3.5 rounded-full transition-all shadow-sm ${
              isRecording
                ? 'bg-[#FF9B9B] text-white animate-pulse'
                : 'bg-white text-[#4A4A4A] hover:bg-[#F5F3F0]'
            }`}
          >
            {isRecording ? (
              <MicOff className="w-5 h-5" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-3.5 bg-[#FFB4B4] text-[#4A4A4A] rounded-full disabled:bg-[#E8E6E3] disabled:text-[#8A8A8A] disabled:cursor-not-allowed hover:bg-[#FFB4B4]/90 transition-all shadow-sm"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-center text-[#8A8A8A] mt-3">
          🎤 음성 버튼을 눌러 말로 이야기할 수도 있어요
        </p>
      </div>
    </div>
  );
}
