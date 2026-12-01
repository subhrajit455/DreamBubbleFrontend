import React from 'react';
import { Home, Tag, ShoppingBag, Heart } from 'lucide-react';

const TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'offers', label: 'Offers', icon: Tag },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'favorite', label: 'Favorite', icon: Heart },
];

export default function BottomNav({ activeTab, onChangeTab, cartCount = 0, favoriteCount = 0 }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="mx-3 mb-2 db-glass-strong rounded-[24px] px-2 py-2 z-30 shrink-0"
    >
      <div className="grid grid-cols-4 items-center">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 py-1 text-[10px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A1F] rounded-xl ${
                isActive ? 'text-[#FF9A1F] font-bold' : 'text-white/55 hover:text-white/90'
              }`}
            >
              <div className="relative">
                <Icon
                  strokeWidth={1.75}
                  className={`w-[19px] h-[19px] transition-transform duration-150 ${
                    isActive
                      ? 'scale-105 text-[#FF9A1F] drop-shadow-[0_0_8px_rgba(255,154,31,0.65)]'
                      : ''
                  } ${tab.id === 'home' && isActive ? 'fill-[#FF9A1F]' : ''}`}
                />
                {tab.id === 'orders' && cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full db-orange-btn text-[9px] font-extrabold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
                {tab.id === 'favorite' && favoriteCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#FF4D3D]" />
                )}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
