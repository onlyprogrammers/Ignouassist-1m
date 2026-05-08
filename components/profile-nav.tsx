"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { BookOpen, CreditCard, Settings, UserCircle } from "lucide-react"

const links = [
  { href: "/profile", label: "Profile", icon: UserCircle },
  { href: "/profile/update", label: "Update Profile", icon: UserCircle },
  { href: "/profile/purchases", label: "Purchased Material", icon: CreditCard },
  { href: "/profile/materials", label: "My Uploads", icon: BookOpen },
  { href: "/profile/settings", label: "Settings", icon: Settings },
]

export function ProfileNav() {
  const pathname = usePathname()

  return (
    <aside className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <nav className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                active ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
