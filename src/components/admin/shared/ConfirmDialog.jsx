import React, { useEffect } from 'react';
import { AlertTriangle, X, RefreshCw } from 'lucide-react';

/**
 * Reusable confirmation modal for deletions and guarded admin actions.
 * Highlights the target item name, explains side effects (e.g. image cleanup),
 * and supports custom content blocks (such as category item reassignment).
 */
export default function ConfirmDialog({
  open = false,
  onClose,
  onConfirm,
  title = 'Confirm Deletion',
  itemName = '',
  description = '',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger', // 'danger' | 'primary'
  loading = false,
  disabled = false,
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, loading, onClose]);

  if (!open) return null;

  const isDanger = confirmVariant === 'danger';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#14295A]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => {
        if (!loading) onClose?.();
      }}
    >
      <div
        className="bg-[#FBF7EF] text-[#14295A] w-full max-w-md rounded-card border border-[#E2D3B8] shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#14295A] text-[#FBF7EF] flex items-center justify-between border-b border-[#1F3D7A]">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                isDanger
                  ? 'bg-[#B5443A]/20 border-[#B5443A]/50 text-[#FBF7EF]'
                  : 'bg-[#1F3D7A] border-[#C9A24A]/60 text-[#E8CF8F]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 id="confirm-dialog-title" className="text-sm sm:text-base font-bold font-heading text-[#FBF7EF]">
              {title}
            </h3>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="p-1 rounded-lg text-[#DCE4F3] hover:text-white hover:bg-[#1F3D7A] transition-colors disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-3.5 text-xs">
          {itemName && (
            <div className="px-3 py-2 rounded-lg bg-[#F3EADB] border border-[#E2D3B8] text-[#14295A] font-semibold">
              Target: <strong className="font-bold text-[#14295A]">{itemName}</strong>
            </div>
          )}

          {description && (
            <p className="text-[#3A5BA0] leading-relaxed text-xs sm:text-sm">{description}</p>
          )}

          {children}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-[#F3EADB] border-t border-[#E2D3B8] flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#E2D3B8] bg-[#FBF7EF] text-[#14295A] font-semibold text-xs hover:bg-white transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={loading || disabled}
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-55 disabled:cursor-not-allowed ${
              isDanger
                ? 'bg-[#B5443A] hover:bg-[#99372e] text-white'
                : 'bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A]'
            }`}
          >
            {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{loading ? 'Processing...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
