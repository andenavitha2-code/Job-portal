import { createContext, useCallback, useState, type ReactNode } from 'react'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

export type ToastVariant = 'success' | 'error' | 'info'

interface Toast {
  id: number
  message: string
  variant: ToastVariant
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void
}

// eslint-disable-next-line react-refresh/only-export-components
export const ToastContext = createContext<ToastContextValue | undefined>(undefined)

let idCounter = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = ++idCounter
      setToasts((prev) => [...prev, { id, message, variant }])
      setTimeout(() => dismiss(id), 4000)
    },
    [dismiss]
  )

  const iconFor = (variant: ToastVariant) => {
    if (variant === 'success') return <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
    if (variant === 'error') return <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
    return <Info className="h-5 w-5 text-ink-600 shrink-0" />
  }

  const borderFor = (variant: ToastVariant) => {
    if (variant === 'success') return 'border-teal-500/40'
    if (variant === 'error') return 'border-rose-500/40'
    return 'border-ink-300'
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-lg border bg-white px-4 py-3 shadow-lg shadow-ink-900/5 ${borderFor(t.variant)}`}
          >
            {iconFor(t.variant)}
            <p className="text-sm text-ink-800 flex-1">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-ink-400 hover:text-ink-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
