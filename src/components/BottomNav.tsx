import { Home, Calendar as CalendarIcon, BarChart3, Lightbulb, Package } from 'lucide-react';

interface BottomNavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function BottomNav({ currentPage, onNavigate }: BottomNavProps) {
  const navItems = [
    { id: 'home', label: '홈', icon: Home },
    { id: 'calendar', label: '캘린더', icon: CalendarIcon },
    { id: 'statistics', label: '통계', icon: BarChart3 },
    { id: 'insights', label: '인사이트', icon: Lightbulb },
    { id: 'inventory', label: '인벤토리', icon: Package },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[rgba(0,0,0,0.06)] safe-area-bottom z-50">
      <div className="max-w-lg mx-auto px-2">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-1 px-2 py-2 transition-colors ${
                  isActive ? 'text-[#FFB4B4]' : 'text-[#8A8A8A]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-2' : 'stroke-1.5'}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}