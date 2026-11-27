import React, { useState, useEffect } from 'react';
import { X, RefreshCw, AlertTriangle } from 'lucide-react';

/**
 * Reusable field wrapper enforcing sentence-case labels, required markers, and inline errors.
 */
export function FormField({ label, htmlFor, required = false, error = '', hint = '', children }) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-bold text-[#14295A]">
          <span>{label}</span>
          {required && <span className="text-[#B5443A] ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-[11px] text-[#3A5BA0]">{hint}</p>}
      {error && (
        <p role="alert" className="text-[11px] font-semibold text-[#B5443A]">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Reusable drawer that slides in from the right on desktop and fills the screen on mobile.
 * Supports form submission, Save/Cancel buttons, loading/uploading disable states,
 * and an inline unsaved-changes discard guard on close.
 */
export default function FormDrawer({
  open = false,
  onClose,
  onSubmit,
  title = '',
  subtitle = '',
  submitLabel = 'Save Changes',
  cancelLabel = 'Cancel',
  saving = false,
  isUploading = false,
  isDirty = false,
  maxWidthClass = 'md:max-w-lg',
  footerExtra = null,
  children,
}) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmDiscard(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) {
        if (isDirty || isUploading) {
          setConfirmDiscard(true);
        } else {
          onClose?.();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, saving, isDirty, isUploading, onClose]);

  if (!open) return null;

  const requestClose = () => {
    if (saving) return;
    if (isDirty || isUploading) {
      setConfirmDiscard(true);
      return;
    }
    onClose?.();
  };

  const handleConfirmDiscard = () => {
    setConfirmDiscard(false);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#14295A]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-drawer-title"
      onClick={requestClose}
    >
      <div
        className={`w-full h-full ${maxWidthClass} bg-[#FBF7EF] text-[#14295A] md:border-l border-[#E2D3B8] shadow-2xl flex flex-col animate-drawer-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Solid Navy Header */}
        <div className="px-5 py-4 bg-[#14295A] text-[#FBF7EF] border-b border-[#1F3D7A] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 id="form-drawer-title" className="text-base sm:text-lg font-bold font-heading text-[#FBF7EF] truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] text-[#DCE4F3] mt-0.5 line-clamp-1">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={requestClose}
            aria-label="Close drawer"
            className="p-1.5 rounded-lg text-[#DCE4F3] hover:text-white hover:bg-[#1F3D7A] transition-colors shrink-0 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Wrapper */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!saving && !isUploading) {
              onSubmit?.(e);
            }
          }}
          noValidate
          className="flex-1 flex flex-col min-h-0"
        >
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {children}
          </div>

          {/* Unsaved Changes Inline Confirmation Banner */}
          {confirmDiscard && (
            <div className="px-5 py-3 bg-[#C9A24A]/15 border-t border-[#C9A24A] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#14295A]">
                <AlertTriangle className="w-4 h-4 text-[#9C7A2E] shrink-0" />
                <span>
                  {isUploading
                    ? 'An upload is still in progress. Discard and cancel?'
                    : 'You have unsaved changes. Discard them?'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#FBF7EF] border border-[#E2D3B8] text-xs font-semibold text-[#14295A] hover:bg-white transition-colors"
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDiscard}
                  className="px-3 py-1.5 rounded-lg bg-[#B5443A] hover:bg-[#99372e] text-white text-xs font-bold transition-colors"
                >
                  Discard & Close
                </button>
              </div>
            </div>
          )}

          {/* Fixed Bottom Action Footer */}
          <div className="px-5 py-3.5 bg-[#F3EADB] border-t border-[#E2D3B8] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div>{footerExtra}</div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                disabled={saving}
                onClick={requestClose}
                className="px-4 py-2 rounded-lg border border-[#E2D3B8] bg-[#FBF7EF] text-[#14295A] font-semibold text-xs hover:bg-white transition-colors disabled:opacity-50"
              >
                {cancelLabel}
              </button>

              <button
                type="submit"
                disabled={saving || isUploading}
                className="px-5 py-2 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {(saving || isUploading) && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {isUploading
                    ? 'Uploading image…'
                    : saving
                    ? 'Saving…'
                    : submitLabel}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
