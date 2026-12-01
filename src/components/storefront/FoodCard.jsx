import React, { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { formatPrice } from '../../data/menu';

export default function FoodCard({
  item,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onQuickAdd,
  className = '',
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [heartPop, setHeartPop] = useState(false);

  const handleFav = (e) => {
    e.stopPropagation();
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 260);
    onToggleFavorite(item.id);
  };

  const handleQuick = (e) => {
    e.stopPropagation();
    onQuickAdd(item);
  };

  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View ${item.name} details`}
      className={`group db-glass rounded-[20px] p-2.5 flex flex-col justify-between cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A1F] ${className}`}
    >
      <div>
        {/* Image Box */}
        <div className="relative h-32 sm:h-40 md:h-44 w-full rounded-[14px] overflow-hidden bg-[#1D1510]">
          {!imgLoaded && (
            <div className="absolute inset-0 animate-pulse bg-white/[0.06]" aria-hidden="true" />
          )}
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            className={`w-full h-full object-cover transition-all duration-300 group-hover:scale-105 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

          {/* Optional Badge (Spicy / Hot) */}
          {item.badge && (
            <span className="absolute top-1.5 left-1.5 db-badge-spicy text-[9px] font-bold px-2 py-0.5 rounded-full">
              {item.badge}
            </span>
          )}

          {/* Heart Favorite Toggle */}
          <button
            type="button"
            onClick={handleFav}
            aria-label={isFavorite ? `Remove ${item.name} from favorites` : `Add ${item.name} to favorites`}
            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center hover:bg-black/65 transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${heartPop ? 'animate-heart-pop' : ''} ${
                isFavorite ? 'fill-[#FF4D3D] text-[#FF4D3D]' : 'text-white/85'
              }`}
            />
          </button>
        </div>

        {/* Title */}
        <h3 className="mt-2 px-0.5 text-[12px] font-bold text-white leading-snug line-clamp-2">
          {item.name}
        </h3>
      </div>

      {/* Price + Orange Quick-Add + */}
      <div className="mt-2 px-0.5 flex items-center justify-between gap-1.5">
        <span className="text-[13px] font-extrabold text-white tabular-nums">
          {formatPrice(item.price)}
        </span>
        <button
          type="button"
          onClick={handleQuick}
          aria-label={`Quick add ${item.name} to cart`}
          className="w-7 h-7 rounded-[10px] db-orange-btn flex items-center justify-center shrink-0"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.6]" />
        </button>
      </div>
    </article>
  );
}
