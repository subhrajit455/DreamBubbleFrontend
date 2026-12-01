import React from 'react';
import { Minus, Plus } from 'lucide-react';

export function GlassCard({ children, className = '', strong = false, ...props }) {
  return (
    <div
      className={`${strong ? 'db-glass-strong' : 'db-glass'} rounded-[22px] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Toggle({ id, label, priceLabel, checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none group"
    >
      <div className="flex items-center gap-2 min-w-0">
        <label
          htmlFor={id}
          onClick={(e) => e.stopPropagation()}
          className="text-xs sm:text-[13px] font-medium text-white/85 group-hover:text-white transition-colors cursor-pointer truncate"
        >
          {label}
        </label>
        {priceLabel && (
          <span className="text-[11px] text-white/50 font-medium shrink-0">
            {priceLabel}
          </span>
        )}
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          onChange(!checked);
        }}
        className={`relative w-11 h-6 rounded-full p-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A1F] shrink-0 ${
          checked
            ? 'bg-gradient-to-r from-[#FF9A1F] to-[#F57C00] shadow-[0_0_14px_rgba(255,140,26,0.48)] border border-white/25'
            : 'bg-white/15 border border-white/15'
        }`}
      >
        <span
          className={`block w-[18px] h-[18px] rounded-full bg-white shadow-md transition-transform duration-200 ease-out ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex items-center gap-1.5 flex-wrap"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF9A1F] ${
              active
                ? 'bg-gradient-to-r from-[#FF9A1F] to-[#F57C00] text-white border border-white/30 shadow-[0_4px_14px_rgba(245,124,0,0.4)]'
                : 'bg-white/[0.06] text-white/70 border border-white/12 hover:bg-white/[0.12] hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function QuantityStepper({ value, onDecrement, onIncrement, min = 1 }) {
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="w-8 h-8 rounded-full db-glass-btn flex items-center justify-center text-white disabled:opacity-40"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className="text-sm font-bold text-white min-w-[18px] text-center tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className="w-8 h-8 rounded-full db-glass-btn flex items-center justify-center text-white"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
