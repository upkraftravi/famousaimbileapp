import React from 'react';
import { Calendar, ClipboardList, User, BarChart3 } from 'lucide-react';
import type { ViewType, UserRole } from '@/lib/types';

interface BottomNavProps {
  activeView: ViewType;
  onNavigate: (view: ViewType) => void;
  role: UserRole;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeView, onNavigate, role }) => {
  const tabs: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
    { id: 'assignments', label: 'Assignments', icon: <ClipboardList className="w-5 h-5" /> },
    ...(role === 'Student'
      ? [{ id: 'dashboard' as ViewType, label: 'Progress', icon: <BarChart3 className="w-5 h-5" /> }]
      : []),
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 safe-area-bottom">
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-1">
        {tabs.map(tab => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all min-w-[64px] ${
                isActive
                  ? 'text-indigo-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <div className={`transition-all ${isActive ? 'scale-110' : ''}`}>
                {tab.icon}
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'text-indigo-600' : 'text-gray-400'}`}>
                {tab.label}
              </span>
              {isActive && (
                <div className="w-1 h-1 rounded-full bg-indigo-600 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
