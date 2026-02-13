import React from 'react';
import { Bell, Music } from 'lucide-react';
import type { User, UserRole } from '@/lib/types';

interface HeaderProps {
  user: User;
  role: UserRole;
}

const Header: React.FC<HeaderProps> = ({ user, role }) => {
  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-lg border-b border-gray-100">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-200">
            <Music className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-medium">{greeting()}</p>
            <h1 className="text-sm font-bold text-gray-900">{user.username}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-semibold rounded-full">
            {role}
          </span>
          <button className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors relative">
            <Bell className="w-5 h-5 text-gray-600" />
            <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
