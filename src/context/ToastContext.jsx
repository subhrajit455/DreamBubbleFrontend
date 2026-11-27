import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = 'info', title = '', message = '', duration = 4000 }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = useMemo(
    () => ({
      success: (message, title = 'Success') => addToast({ type: 'success', title, message }),
      error: (message, title = 'Action Failed') => addToast({ type: 'error', title, message, duration: 5500 }),
      info: (message, title = 'Notice') => addToast({ type: 'info', title, message }),
    }),
    [addToast]
  );

  const value = useMemo(
    () => ({ toast, addToast, removeToast }),
    [toast, addToast, removeToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Global Toast Container */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-[80] flex flex-col gap-2.5 pointer-events-none"
      >
        {toasts.map((item) => {
          const isSuccess = item.type === 'success';
          const isError = item.type === 'error';

          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto bg-[#FBF7EF] text-[#14295A] rounded-xl border shadow-2xl p-3.5 flex items-start gap-3 animate-toast-in ${
                isSuccess
                  ? 'border-[#3F7D5C]/50'
                  : isError
                  ? 'border-[#B5443A]/50'
                  : 'border-[#C9A24A]'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isSuccess
                    ? 'bg-[#3F7D5C]/15 text-[#3F7D5C]'
                    : isError
                    ? 'bg-[#B5443A]/15 text-[#B5443A]'
                    : 'bg-[#C9A24A]/20 text-[#9C7A2E]'
                }`}
              >
                {isSuccess ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isError ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <Info className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                {item.title && (
                  <div className="text-xs font-bold text-[#14295A] font-heading">{item.title}</div>
                )}
                <p className="text-xs text-[#3A5BA0] leading-snug break-words mt-0.5">
                  {item.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => removeToast(item.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-md text-[#3A5BA0] hover:text-[#14295A] hover:bg-[#F3EADB] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside a ToastProvider');
  }
  return ctx;
}
