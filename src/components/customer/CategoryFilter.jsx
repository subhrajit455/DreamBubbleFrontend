import React from 'react';

function resolveCategoryEmoji(cat) {
  const rawIcon = (cat?.icon || '').trim();
  const text = `${cat?.name || ''} ${cat?.slug || ''}`.toLowerCase();

  if (text.includes('burger') || text.includes('sandwich') || text.includes('slider')) return '🍔';
  if (text.includes('pizza') || text.includes('flatbread')) return '🍕';
  if (text.includes('chicken') || text.includes('wing') || text.includes('popcorn') || text.includes('nugget')) return '🍗';
  if (text.includes('fries') || text.includes('fry') || text.includes('snack') || text.includes('bite') || text.includes('street') || text.includes('momos')) return '🍟';
  if (text.includes('matcha') || text.includes('green tea')) return '🍵';
  if (text.includes('coffee') || text.includes('latte') || text.includes('frappe')) return '☕';
  if (text.includes('waffle') || text.includes('dessert') || text.includes('sweet')) return '🧇';
  if (text.includes('milk') || text.includes('boba') || text.includes('bubble') || text.includes('pearl')) return '🧋';
  if (text.includes('fruit') || text.includes('drink') || text.includes('cooler') || text.includes('soda') || text.includes('juice') || text.includes('beverage')) return '🥤';

  if (rawIcon) return rawIcon;
  return '🧋';
}

export default function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="relative">
      <div className="flex items-stretch gap-2.5 sm:gap-3 overflow-x-auto py-1 no-scrollbar touch-pan-x">
        {/* "All" Squircle Tile */}
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`min-w-[72px] sm:min-w-[84px] px-3 py-3 rounded-[20px] flex flex-col items-center justify-center gap-1.5 shrink-0 ${
            selectedCategory === 'all'
              ? 'tile-cat-active text-white'
              : 'tile-cat text-txt-secondary hover:text-white'
          }`}
        >
          <span className="text-2xl sm:text-[26px] leading-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
            🔥
          </span>
          <span
            className={`text-[11px] sm:text-xs tracking-tight whitespace-nowrap ${
              selectedCategory === 'all' ? 'font-bold text-white' : 'font-medium text-txt-secondary'
            }`}
          >
            All
          </span>
        </button>

        {/* Dynamic Category Squircle Tiles */}
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat._id;
          const emoji = resolveCategoryEmoji(cat);

          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => onSelectCategory(cat._id)}
              className={`min-w-[72px] sm:min-w-[84px] px-3.5 py-3 rounded-[20px] flex flex-col items-center justify-center gap-1.5 shrink-0 ${
                isSelected
                  ? 'tile-cat-active text-white'
                  : 'tile-cat text-txt-secondary hover:text-white'
              }`}
            >
              <span className="text-2xl sm:text-[26px] leading-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]">
                {emoji}
              </span>
              <span
                className={`text-[11px] sm:text-xs tracking-tight max-w-[92px] truncate ${
                  isSelected ? 'font-bold text-white' : 'font-medium text-txt-secondary'
                }`}
              >
                {cat.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
