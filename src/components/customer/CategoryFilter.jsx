import React from 'react';

export default function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="relative">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar touch-pan-x">
        
        {/* "All" button */}
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shadow-xs ${
            selectedCategory === 'all'
              ? 'bg-[#C9A24A] text-[#14295A] font-bold border border-[#C9A24A]'
              : 'bg-[#FBF7EF] text-[#14295A] hover:bg-[#F3EADB] border border-[#E2D3B8]'
          }`}
        >
          All Items
        </button>

        {/* Dynamic Categories */}
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat._id;
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => onSelectCategory(cat._id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shadow-xs ${
                isSelected
                  ? 'bg-[#C9A24A] text-[#14295A] font-bold border border-[#C9A24A]'
                  : 'bg-[#FBF7EF] text-[#14295A] hover:bg-[#F3EADB] border border-[#E2D3B8]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}

      </div>
    </div>
  );
}