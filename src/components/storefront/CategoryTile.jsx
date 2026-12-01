import React from 'react';

export default function CategoryTile({ category, isActive, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(category.id)}
      aria-pressed={isActive}
      className={`min-w-[60px] px-2.5 py-2.5 rounded-[16px] flex flex-col items-center justify-center gap-1.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A1F] ${
        isActive ? 'db-cat-tile-active text-white' : 'db-cat-tile text-white/70 hover:text-white'
      }`}
    >
      <span className="text-xl leading-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]" aria-hidden="true">
        {category.emoji}
      </span>
      <span className={`text-[11px] leading-tight whitespace-nowrap ${isActive ? 'font-bold text-white' : 'font-medium'}`}>
        {category.label}
      </span>
    </button>
  );
}
