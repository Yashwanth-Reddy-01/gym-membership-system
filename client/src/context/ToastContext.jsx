import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = "info", status }) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type, status }]);
      setTimeout(() => removeToast(id), 4500);
    },
    [removeToast]
  );

  const styles = {
    success: {
      border: "border-emerald-200 bg-white",
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    error: {
      border: "border-rose-200 bg-white",
      icon: <XCircle className="h-5 w-5 text-rose-600 shrink-0" />,
      badge: "bg-rose-50 text-rose-700 border-rose-200",
    },
    warning: {
      border: "border-amber-200 bg-white",
      icon: <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />,
      badge: "bg-amber-50 text-amber-700 border-amber-200",
    },
    info: {
      border: "border-slate-200 bg-white",
      icon: <Info className="h-5 w-5 text-slate-600 shrink-0" />,
      badge: "bg-slate-100 text-slate-700 border-slate-200",
    },
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 w-[360px] max-w-[calc(100vw-2rem)] pointer-events-none">
        {toasts.map((toast) => {
          const s = styles[toast.type] || styles.info;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg shadow-slate-900/5 transition-all ${s.border}`}
            >
              {s.icon}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-900 truncate">{toast.title}</p>
                  {toast.status && (
                    <span className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border ${s.badge}`}>
                      HTTP {toast.status}
                    </span>
                  )}
                </div>
                {toast.message && (
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{toast.message}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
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
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
