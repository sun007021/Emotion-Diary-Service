import { useState } from 'react';
import { Home } from './components/Home';
import { ChatDiary } from './components/ChatDiary';
import { CalendarView } from './components/CalendarView';
import { Statistics } from './components/Statistics';
import { Insights } from './components/Insights';
import { InventoryPage } from './components/InventoryPage';
import { BottomNav } from './components/BottomNav';
import { DiaryDetail } from './components/DiaryDetail';
import { RewardModal } from './components/RewardModal';
import { Diary } from './utils/api';
import { getNewRewards, claimReward, getProgress } from './utils/rewardSystem';

type Page = 'home' | 'diary' | 'calendar' | 'statistics' | 'insights' | 'inventory';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedDiary, setSelectedDiary] = useState<Diary | null>(null);
  const [newRewards, setNewRewards] = useState<any[]>([]);

  const handleStartDiary = () => {
    setCurrentPage('diary');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  const handleDiaryComplete = () => {
    // 보상 확인
    const progress = getProgress();
    const rewards = getNewRewards(progress);
    
    if (rewards.length > 0) {
      setNewRewards(rewards);
    }
    
    setCurrentPage('home');
  };

  const handleDateSelect = (diary: Diary) => {
    setSelectedDiary(diary);
  };

  const handleDiaryDelete = () => {
    setSelectedDiary(null);
    setCurrentPage('calendar');
  };

  const handleClaimReward = (rewardId: string) => {
    claimReward(rewardId);
    setNewRewards(prev => prev.filter(r => r.id !== rewardId));
  };

  return (
    <div className="h-screen flex flex-col bg-[#FAF8F5]">
      {/* 메인 콘텐츠 */}
      <main className="flex-1 overflow-hidden pb-16">
        {currentPage === 'home' && (
          <Home onStartDiary={handleStartDiary} onNavigate={handleNavigate} />
        )}
        
        {currentPage === 'diary' && (
          <ChatDiary onComplete={handleDiaryComplete} />
        )}
        
        {currentPage === 'calendar' && (
          <CalendarView onDateSelect={handleDateSelect} />
        )}
        
        {currentPage === 'statistics' && <Statistics />}
        
        {currentPage === 'insights' && <Insights />}
        
        {currentPage === 'inventory' && <InventoryPage />}
      </main>

      {/* 하단 네비게이션 */}
      <BottomNav currentPage={currentPage} onNavigate={handleNavigate} />

      {/* 일기 상세 모달 */}
      {selectedDiary && (
        <DiaryDetail
          diary={selectedDiary}
          onClose={() => setSelectedDiary(null)}
          onDelete={handleDiaryDelete}
        />
      )}

      {/* 보상 모달 */}
      {newRewards.length > 0 && (
        <RewardModal
          rewards={newRewards}
          onClose={() => setNewRewards([])}
          onClaim={handleClaimReward}
        />
      )}
    </div>
  );
}

export default App;