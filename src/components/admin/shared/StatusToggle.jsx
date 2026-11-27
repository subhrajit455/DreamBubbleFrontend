import React from 'react';
import { RefreshCw } from 'lucide-react';

/**
 * Accessible gold active/inactive switch styled in the Dream Bubbles navy/beige/gold theme.
 */
export default function StatusToggle({
  checked = false,
  onChange,
  disabled = false,
  loading = false,
  label = '',
  activeText = 'Active',
  inactiveText = 'Inactive',
  size = 'md',
  ariaLabel,
}) {
  const isSmall = size === 'sm';

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel || label || (checked ? activeText : inactiveText)}
        disabled={disabled || loading}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled && !loading && typeof onChange === 'function') {
            onChange(!checked);
          }
        }}
        className={`relative inline-flex items-center shrink-0 rounded-full border transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24A] focus-visible:ring-offset-1 ${
          isSmall ? 'w-9 h-5' : 'w-11 h-6'
        } ${
          checked
            ? 'bg-[#C9A24A] border-[#9C7A2E]'
            : 'bg-[#E2D3B8] border-[#C9B79A]'
        } ${disabled || loading ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span
          className={`inline-flex items-center justify-center rounded-full bg-[#FBF7EF] shadow-xs transition-transform duration-200 ${
            isSmall ? 'w-3.5 h-3.5' : 'w-[18px] h-[18px]'
          } ${
            checked
              ? isSmall
                ? 'translate-x-[18px]'
                : 'translate-x-[22px]'
              : 'translate-x-[3px]'
          }`}
        >
          {loading && <RefreshCw className="w-2.5 h-2.5 animate-spin text-[#14295A]" />}
        </span>
      </button>

      {label ? (
        <span className="text-xs font-semibold text-[#14295A] select-none">{label}</span>
      ) : (activeText || inactiveText) ? (
        <span
          className={`text-[11px] font-bold select-none ${
            checked ? 'text-[#9C7A2E]' : 'text-[#3A5BA0]'
          }`}
        >
          {checked ? activeText : inactiveText}
        </span>
      ) : null}
    </div>
  );
}
