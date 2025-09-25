import { createContext, useCallback, useContext, useMemo, useState } from "react";

type Toast = { id: string; message: string; type?: "error" | "success" | "info" };

const ToastContext = createContext<{ notify: (t: Omit<Toast, "id">) => void } | null>(null);

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used within ToastProvider");
    return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const notify = useCallback((t: Omit<Toast, "id">) => {
        const id = crypto.randomUUID();
        setToasts(prev => [...prev, { id, ...t }]);
        setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000);
    }, []);
    const value = useMemo(() => ({ notify }), [notify]);
    return (
        <ToastContext.Provider value={value}>
            {children}
            <div style={{ position: "fixed", right: 24, bottom: 32, display: "grid", gap: 14, zIndex: 100 }}>
                {toasts.map(t => (
                    <div
                        key={t.id}
                        style={{
                            background: t.type === 'error' ? '#ef4444' : t.type === 'success' ? '#22c55e' : '#2563eb',
                            color: '#fff',
                            border: t.type === 'error' ? '2.5px solid #b91c1c' : t.type === 'success' ? '2.5px solid #15803d' : '2.5px solid #1d4ed8',
                            fontWeight: 700,
                            fontSize: 18,
                            boxShadow: '0 6px 32px #0006',
                            padding: '18px 32px',
                            borderRadius: 14,
                            minWidth: 260,
                            letterSpacing: 0.2,
                            textAlign: 'center',
                            opacity: 0.98,
                        }}
                    >
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}



