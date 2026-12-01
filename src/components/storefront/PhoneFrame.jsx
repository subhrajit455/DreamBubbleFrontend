import React from 'react';
import { Wifi } from 'lucide-react';

/**
 * Desktop iPhone-style frame matching the reference dual-phone mockup.
 * Renders status bar (9:41, signal, wifi, battery) and bottom home indicator.
 */
export default function PhoneFrame({ children, className = '' }) {
  return (
    <div
      className={`db-phone-frame relative flex flex-col overflow-hidden w-full max-w-[378px] h-[770px] ${className}`}
    >
      {/* iOS Status Bar (Desktop Phone Mockup Only) */}
      <div className="shrink-0 px-7 pt-3.5 pb-1.5 flex items-center justify-between text-[12px] font-semibold text-white/95 z-30 select-none">
        <span className="tracking-tight font-bold">9:41</span>

        {/* Subtle Notch / Dynamic Speaker Pill */}
        <div
          aria-hidden="true"
          className="w-24 h-5 rounded-full bg-black/75 border border-white/[0.06] flex items-center justify-center gap-1.5"
        >
          <span className="w-8 h-1 rounded-full bg-white/15" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#1C2A3A]" />
        </div>

        <div className="flex items-center gap-1.5">
          {/* Signal bars */}
          <div className="flex items-end gap-[1.5px] h-2.5" aria-hidden="true">
            <span className="w-[2px] h-1 bg-white rounded-xs" />
            <span className="w-[2px] h-1.5 bg-white rounded-xs" />
            <span className="w-[2px] h-2 bg-white rounded-xs" />
            <span className="w-[2px] h-2.5 bg-white rounded-xs" />
          </div>
          <Wifi className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          {/* Battery */}
          <div className="flex items-center gap-0.5" aria-hidden="true">
            <div className="w-5 h-2.5 rounded-[3px] border border-white/80 p-[1.5px] flex items-center">
              <div className="w-full h-full bg-white rounded-[1px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Screen Content */}
      <div className="flex-1 min-h-0 relative flex flex-col overflow-hidden">
        {children}
      </div>

      {/* Bottom Home Indicator Bar */}
      <div className="shrink-0 py-2 flex justify-center z-30 pointer-events-none">
        <div className="w-28 h-1 rounded-full bg-white/35" />
      </div>
    </div>
  );
}
