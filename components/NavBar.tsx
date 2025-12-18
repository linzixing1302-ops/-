import React from 'react';
import { Compass, Book, Mountain, UserSearch } from 'lucide-react';
import { PageView } from '../types';

interface NavBarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
}

export const NavBar: React.FC<NavBarProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { id: PageView.BASE_CAMP, icon: Compass, label: '出发大厅' },
    { id: PageView.TRAIL_LOGS, icon: Book, label: '碎碎念' },
    { id: PageView.SUMMIT_VIEWS, icon: Mountain, label: '上帝视角' },
    { id: PageView.RADIO_TOWER, icon: UserSearch, label: '人类观察' },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-md">
      <nav className="bg-white/80 backdrop-blur-md shadow-xl rounded-full p-2 flex justify-between items-center border border-white/50">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center w-full py-2 transition-all duration-300 rounded-full ${
                isActive ? 'text-nature-secondary bg-emerald-50' : 'text-slate-400 hover:text-nature-primary'
              }`}
            >
              <item.icon size={24} className={isActive ? 'fill-emerald-100' : ''} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] font-medium mt-1 ${isActive ? 'block' : 'hidden sm:block'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};