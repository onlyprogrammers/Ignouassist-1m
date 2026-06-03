"use client"

/**
 * Global App Toast — mounts once in layout, triggered via appToast() from anywhere.
 *
 * Usage:
 *   import { appToast } from '@/components/app-toast'
 *   appToast.error("You've already purchased this assignment.")
 *   appToast.warn("Please sign in before purchasing.")
 *   appToast.success("Payment successful!")
 *   appToast.info("Item added to cart.")
 */

import { useEffect, useState, useCallback } from "react"
import { X, CheckCircle, AlertTriangle, XCircle, Info } from "lucide-react"

type ToastType = "success" | "error" | "warn" | "info"

interface ToastMsg {
  id: number
  type: ToastType
  message: string
}

// ── singleton event bus ───────────────────────────────────────────────────────
let _push: ((msg: Omit<ToastMsg, "id">) => void) | null = null
let _idCounter = 0

export const appToast = {
  success: (message: string) => _push?.({ type: "success", message }),
  error:   (message: string) => _push?.({ type: "error",   message }),
  warn:    (message: string) => _push?.({ type: "warn",    message }),
  info:    (message: string) => _push?.({ type: "info",    message }),
}

// ── style map ─────────────────────────────────────────────────────────────────
const styles: Record<ToastType, { bar: string; bg: string; icon: string; Icon: React.ElementType }> = {
  success: { bar: "bg-green-500",  bg: "bg-white border-green-200",  icon: "text-green-500",  Icon: CheckCircle    },
  error:   { bar: "bg-red-500",    bg: "bg-white border-red-200",    icon: "text-red-500",    Icon: XCircle        },
  warn:    { bar: "bg-yellow-400", bg: "bg-white border-yellow-200", icon: "text-yellow-500", Icon: AlertTriangle  },
  info:    { bar: "bg-blue-500",   bg: "bg-white border-blue-200",   icon: "text-blue-500",   Icon: Info           },
}

const DURATION = 5000   // ms before auto-dismiss
const ANIM     = 320    // ms slide-down animation

// ── component ────────────────────────────────────────────────────────────────
export function AppToastProvider() {
  const [toasts, setToasts] = useState<(ToastMsg & { leaving?: boolean })[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.map((t) => t.id === id ? { ...t, leaving: true } : t))
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), ANIM)
  }, [])

  const push = useCallback((msg: Omit<ToastMsg, "id">) => {
    const id = ++_idCounter
    setToasts((prev) => [...prev.slice(-4), { ...msg, id }])   // max 5 stacked
    setTimeout(() => dismiss(id), DURATION)
  }, [dismiss])

  useEffect(() => { _push = push; return () => { _push = null } }, [push])

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="fixed top-4 left-1/2 z-[9999] flex -translate-x-1/2 flex-col items-center gap-2"
      style={{ pointerEvents: "none" }}
    >
      {toasts.map((t) => {
        const s = styles[t.type]
        const Icon = s.Icon
        return (
          <div
            key={t.id}
            role="alert"
            style={{
              pointerEvents: "auto",
              animation: t.leaving
                ? `toastSlideUp ${ANIM}ms ease forwards`
                : `toastSlideDown ${ANIM}ms ease`,
              maxWidth: "min(92vw, 420px)",
            }}
            className={`relative w-full overflow-hidden rounded-2xl border shadow-xl ${s.bg}`}
          >
            {/* coloured left bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl ${s.bar}`} />

            {/* progress bar */}
            <div
              className={`absolute bottom-0 left-0 h-0.5 rounded-full ${s.bar}`}
              style={{
                width: t.leaving ? "0%" : "100%",
                transition: t.leaving ? `width ${ANIM}ms ease` : `width ${DURATION}ms linear`,
              }}
            />

            <div className="flex items-start gap-3 pl-4 pr-10 py-3.5">
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${s.icon}`} />
              <p className="text-sm font-medium leading-snug text-slate-800">{t.message}</p>
            </div>

            {/* close */}
            <button
              onClick={() => dismiss(t.id)}
              className="absolute right-2 top-2.5 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}

      {/* keyframe animations injected once */}
      <style>{`
        @keyframes toastSlideDown {
          from { opacity: 0; transform: translateY(-18px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)     scale(1);    }
        }
        @keyframes toastSlideUp {
          from { opacity: 1; transform: translateY(0)     scale(1);    }
          to   { opacity: 0; transform: translateY(-14px) scale(0.96); }
        }
      `}</style>
    </div>
  )
}
