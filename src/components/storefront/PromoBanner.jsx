import React from 'react';
import { Flame } from 'lucide-react';
import ChickenFireVideo from './ChickenFireVideo';

export default function PromoBanner({ onOrderNow }) {
  return (
    <div className="relative db-glass rounded-[22px] p-4 sm:p-6 overflow-hidden">
      {/* Chicken-in-Fire Video Background with balanced gradient scrim */}
      <ChickenFireVideo
        className="absolute inset-0 opacity-45 pointer-events-none"
        videoClassName="w-full h-full object-cover"
        emberCount={14}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B0907]/90 via-[#140F0B]/60 to-transparent pointer-events-none"
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        {/* Left Copy */}
        <div className="space-y-1.5 max-w-[56%]">
          <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-white/80">
            <Flame className="w-3 h-3 text-[#FF9A1F] fill-[#FF9A1F]" />
            <span>Limited Time Offer</span>
          </div>

          <h2 className="text-xl sm:text-3xl font-extrabold text-white leading-tight">
            Spicy Chicken
            <span className="block text-[#FF9A1F] font-bold">Fire Combo</span>
          </h2>

          <p className="hidden sm:block text-xs text-white/70 max-w-sm leading-relaxed">
            Flame-grilled crispy chicken, peri-peri fries, and an ice-cold drink — 20% off today.
          </p>

          <button
            type="button"
            onClick={onOrderNow}
            className="mt-1 px-5 py-2 rounded-full db-orange-btn text-xs sm:text-sm font-bold"
          >
            Order Now
          </button>
        </div>

        {/* Right Combo Visual + 20% OFF Badge */}
        <div className="relative flex items-center justify-end shrink-0">
          <div className="absolute -left-5 sm:-left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#1C1612]/90 backdrop-blur-md border border-white/15 flex flex-col items-center justify-center text-center shadow-lg">
            <span className="text-xs sm:text-sm font-extrabold text-white leading-none">20%</span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-white/75 leading-none mt-0.5">OFF</span>
          </div>

          <div className="w-28 h-24 sm:w-44 sm:h-36 md:w-48 md:h-40 rounded-[18px] overflow-hidden border border-white/15 shadow-xl bg-[#1A120D]">
            <img
              src="/assets/food/spicy-burger-combo.jpg"
              alt="Spicy Chicken Fire Combo with crispy fries and iced cola"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
