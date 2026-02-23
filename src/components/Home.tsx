import { PenLine, Calendar, Sparkles, TrendingUp, Heart, Gift } from 'lucide-react';
import { useState, useEffect } from 'react';
import { diaryApi, emotionApi } from '../utils/api';
import { getProgress, REWARDS } from '../utils/rewardSystem';
import { EumiCharacter } from './EumiCharacter';

interface HomeProps {
  onStartDiary: () => void;
  onNavigate: (page: string) => void;
}

export function Home({ onStartDiary, onNavigate }: HomeProps) {
  const [todayDiaryExists, setTodayDiaryExists] = useState(false);
  const [recentSatisfaction, setRecentSatisfaction] = useState<number>(0);
  const [weekStreak, setWeekStreak] = useState(0);
  const [topEmotion, setTopEmotion] = useState<string>('');
  const [progress, setProgress] = useState(getProgress());

  const today = new Date();
  const dateStr = today.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
  const timeStr = today.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  useEffect(() => {
    loadDashboardData();
    setProgress(getProgress());
  }, []);

  const loadDashboardData = async () => {
    try {
      const todayStr = today.toISOString().split('T')[0];

      // 오늘 일기 확인
      const todayDiary = await diaryApi.getByDate(todayStr);
      setTodayDiaryExists(!!todayDiary);

      if (todayDiary) {
        setRecentSatisfaction(todayDiary.satisfaction);
      }

      // 감정 통계 (mock 유지)
      const stats = await emotionApi.getStats('week');
      if (stats.emotions.length > 0) {
        setTopEmotion(stats.emotions[0].name);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const nextReward = REWARDS.find(r => r.requiredStreak > progress.currentStreak);

  return (
    <div className="flex flex-col h-full max-w-lg mx-auto bg-[#FAF8F5]">
      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
        {/* 헤더 - 이음이 소개 */}
        <div className="bg-white/80 backdrop-blur-sm rounded-[2rem] p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <EumiCharacter size="lg" mood="happy" />
            <div className="flex-1">
              <p className="text-sm text-[#8A8A8A]">안녕하세요!</p>
              <h1 className="text-xl font-bold text-[#4A4A4A]">이음이와 함께해요</h1>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[rgba(0,0,0,0.06)] flex items-center justify-between">
            <p className="text-sm text-[#6A6A6A]">{dateStr} • {timeStr}</p>
            <div className="flex items-center gap-1 text-sm font-semibold text-[#FFB4B4]">
              <span>Lv.{progress.level}</span>
            </div>
          </div>
        </div>

        {/* 오늘의 일기 카드 */}
        {!todayDiaryExists ? (
          <button
            onClick={onStartDiary}
            className="w-full bg-gradient-to-br from-[#FFB4B4] to-[#FFD4D4] rounded-[2rem] p-8 shadow-md hover:shadow-lg transition-all active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <div className="text-left">
                <div className="mb-3">
                  <EumiCharacter size="md" mood="excited" showShadow={false} />
                </div>
                <h2 className="font-bold text-xl text-[#4A4A4A] mb-1">
                  오늘의 일기 작성
                </h2>
                <p className="text-sm text-[#6A6A6A]">
                  이음이와 대화하며 하루를 기록해보세요
                </p>
              </div>
              <PenLine className="w-8 h-8 text-[#4A4A4A] opacity-50" />
            </div>
          </button>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-[2rem] p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-[#B4FFD4]/30 rounded-full flex items-center justify-center">
                ✅
              </div>
              <h2 className="font-bold text-lg text-[#4A4A4A]">오늘의 일기 완료!</h2>
            </div>
            <p className="text-sm text-[#6A6A6A]">
              오늘도 소중한 하루를 기록해주셨네요 😊
            </p>
          </div>
        )}

        {/* 연속 기록 & 다음 보상 */}
        <div className="bg-gradient-to-br from-[#FFDEB4] to-[#FFE4C4] rounded-[2rem] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-[#4A4A4A]/70 mb-1">연속 기록</p>
              <p className="text-3xl font-bold text-[#4A4A4A]">
                🔥 {progress.currentStreak}일
              </p>
            </div>
            <EumiCharacter size="lg" mood="happy" />
          </div>
          
          {nextReward && (
            <div className="pt-4 border-t border-[#4A4A4A]/10">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[#4A4A4A]/70">다음 보상까지</p>
                <p className="text-sm font-semibold text-[#4A4A4A]">
                  {nextReward.requiredStreak - progress.currentStreak}일 남음
                </p>
              </div>
              <div className="bg-white/50 rounded-full h-2 overflow-hidden mb-2">
                <div
                  className="bg-[#FFB4B4] h-full rounded-full transition-all"
                  style={{ width: `${(progress.currentStreak / nextReward.requiredStreak) * 100}%` }}
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{nextReward.emoji}</span>
                <span className="text-sm font-medium text-[#4A4A4A]">{nextReward.name}</span>
              </div>
            </div>
          )}
        </div>

        {/* 통계 카드 그리드 */}
        <div className="grid grid-cols-2 gap-3">
          {/* 총 기록일 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-[#B4D4FF]/30 rounded-full flex items-center justify-center text-lg">
                📝
              </div>
              <span className="text-sm text-[#8A8A8A]">총 기록</span>
            </div>
            <p className="text-3xl font-bold text-[#4A4A4A]">{progress.totalDiaries}</p>
            <p className="text-xs text-[#8A8A8A] mt-1">일 기록</p>
          </div>

          {/* 포인트 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-[#FFB4B4]/30 rounded-full flex items-center justify-center text-lg">
                ⭐
              </div>
              <span className="text-sm text-[#8A8A8A]">포인트</span>
            </div>
            <p className="text-3xl font-bold text-[#FFB4B4]">{progress.points}</p>
            <p className="text-xs text-[#8A8A8A] mt-1">점</p>
          </div>
        </div>

        {/* 빠른 메뉴 */}
        <div className="space-y-3">
          <h3 className="font-semibold text-[#4A4A4A] px-1">빠른 메뉴</h3>
          
          <button
            onClick={() => onNavigate('inventory')}
            className="w-full bg-gradient-to-br from-[#D4B4FF] to-[#E4D4FF] rounded-[1.5rem] p-5 shadow-sm hover:shadow-md transition-all active:scale-[0.98] text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Gift className="w-6 h-6 text-[#4A4A4A]" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-[#4A4A4A] mb-1">인벤토리</h4>
                <p className="text-sm text-[#4A4A4A]/70">이음이와 함께 놀아요</p>
              </div>
              {progress.inventory.length > 0 && (
                <div className="w-6 h-6 bg-[#FFB4B4] text-white rounded-full flex items-center justify-center text-xs font-bold">
                  {progress.inventory.length}
                </div>
              )}
            </div>
          </button>

          <button
            onClick={() => onNavigate('calendar')}
            className="w-full bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-5 shadow-sm hover:shadow-md transition-all active:scale-[0.98] text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#B4D4FF]/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Calendar className="w-6 h-6 text-[#4A4A4A]" />
              </div>
              <div>
                <h4 className="font-semibold text-[#4A4A4A] mb-1">캘린더</h4>
                <p className="text-sm text-[#8A8A8A]">지난 일기를 확인하세요</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => onNavigate('insights')}
            className="w-full bg-white/80 backdrop-blur-sm rounded-[1.5rem] p-5 shadow-sm hover:shadow-md transition-all active:scale-[0.98] text-left"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#FFB4B4]/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-6 h-6 text-[#4A4A4A]" />
              </div>
              <div>
                <h4 className="font-semibold text-[#4A4A4A] mb-1">인사이트</h4>
                <p className="text-sm text-[#8A8A8A]">AI 분석 리포트</p>
              </div>
            </div>
          </button>
        </div>

        {/* 이음이 팁 */}
        <div className="bg-[#FFDEB4]/30 rounded-[2rem] p-6 shadow-sm">
          <div className="flex gap-3">
            <EumiCharacter size="sm" mood="happy" />
            <div>
              <h3 className="font-semibold text-[#4A4A4A] mb-2">이음이의 한마디</h3>
              <p className="text-sm text-[#6A6A6A] leading-relaxed">
                매일 꾸준히 감정을 기록하면 자신을 더 잘 이해할 수 있어요. 
                작은 감정도 소중하니 편하게 기록해보세요! 💕
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}