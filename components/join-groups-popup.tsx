"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"

const WHATSAPP_URL = "https://chat.whatsapp.com/C2yw9ip0bleAe7Y4Y9KU6L"
const TELEGRAM_URL = "https://t.me/ignoustudyguide"
const STORAGE_KEY = "join_groups_dismissed_v1"
const QUIET_ROUTES = new Set([
  "/programme",
  "/course-list",
  "/course-dashboard",
  "/unit",
  "/course-notes",
  "/assignment",
  "/pyqs",
  "/mock-test",
  "/flashcards",
  "/video-lessons",
  "/audio-lessons",
  "/ai-tutor",
  "/study-planner",
  "/student-dashboard",
  "/blog-articles",
])

export default function JoinGroupsPopup() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (QUIET_ROUTES.has(pathname)) return

    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) {
        // show after small delay so it doesn't clash with initial paint
        const t = setTimeout(() => setVisible(true), 600)
        return () => clearTimeout(t)
      }
    } catch {
      // ignore
    }
  }, [pathname])

  function close(persist = true) {
    setVisible(false)
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, "1")
        setDismissed(true)
      } catch {
        // ignore
      }
    }
  }

  if (QUIET_ROUTES.has(pathname) || !visible || dismissed) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => close(false)} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
        <button
          aria-label="Close"
          onClick={() => close(true)}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center">
          <h3 className="text-lg font-extrabold text-gray-900">Join our study groups</h3>
          <p className="mt-1 text-sm text-gray-600">Get updates and study help in our WhatsApp and Telegram communities.</p>
        </div>

        <div className="mt-4 grid gap-3">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-700"
            onClick={() => close(true)}
          >
            Join WhatsApp group
          </a>

          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
            onClick={() => close(true)}
          >
            Join Telegram channel
          </a>

          <button
            onClick={() => close(true)}
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  )
}
