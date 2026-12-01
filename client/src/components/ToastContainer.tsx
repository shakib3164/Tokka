import { X } from 'lucide-react';
import { useGameStore } from '../stores/gameStore';

const LEVEL_CLS = {
  info: 'bg-sand-cream text-ink',
  warning: 'bg-sun-gold text-ink',
  success: 'bg-leaf-green text-white',
} as const;

export function ToastContainer() {
  const toasts = useGameStore((s) => s.toasts);
  const dismiss = useGameStore((s) => s.dismissToast);
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[min(92vw,420px)] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center justify-between gap-2 px-3.5 py-2 border-[3px] border-ink rounded-xl shadow-cartoon font-bold text-sm ${LEVEL_CLS[t.level]}`}
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg hover:bg-ink/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
