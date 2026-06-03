"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Loader2, Mail, Phone, Hash, BookOpen, CreditCard, Download,
  ShieldCheck, Settings, ShoppingCart, Upload, FileText,
  UserRoundPen, HelpCircle, ArrowRight, Bell, Star,
  GraduationCap, LogOut, Copy, CheckCircle, ExternalLink,
} from "lucide-react"
import { appToast } from "@/components/app-toast"
import { useAuth } from "@/components/auth-provider"

type UserProfile = {
  id: string
  first_name?: string
  last_name?: string | null
  firstName?: string
  lastName?: string | null
  email: string
  phone: string | null
  enrollment_number?: string | null
  enrollmentNumber?: string | null
  programme: string | null
  role: string
  account_status?: string
  email_verified_at?: string | null
}

type DashboardData = {
  profile: UserProfile
  purchases: unknown[]
  subscriptions: unknown[]
  downloads: unknown[]
  activity: { id: string; event_type: string; created_at: string }[]
}

export default function ProfilePage() {
  const router = useRouter()
  const { logout } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch("/api/user/dashboard")
      .then((res) => {
        if (res.status === 401) {
          appToast.warn("Please sign in to view your profile.")
          router.push("/signin")
          return null
        }
        return res.json()
      })
      .then((data: DashboardData | null) => {
        setProfile(data?.profile ?? null)
        setDashboard(data)
      })
      .finally(() => setLoading(false))
  }, [router])

  function copyEmail() {
    if (!profile) return
    navigator.clipboard.writeText(profile.email).then(() => {
      setCopied(true)
      appToast.success("Email copied to clipboard.")
      setTimeout(() => setCopied(false), 2000)
    })
  }

  async function handleLogout() {
    await logout()
    appToast.info("You've been signed out.")
    router.push("/")
    router.refresh()
  }

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
    </div>
  )
  if (!profile) return null

  const firstName = profile.firstName || profile.first_name || ""
  const lastName  = profile.lastName  || profile.last_name  || ""
  const enrollmentNumber = profile.enrollmentNumber || profile.enrollment_number || ""
  const fullName = [firstName, lastName].filter(Boolean).join(" ")
  const isVerified = !!profile.email_verified_at

  return (
    <div className="space-y-5">
      {/* Profile header card */}
      <Card className="border-gray-200 bg-white">
        <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-2xl">{fullName || "Profile"}</CardTitle>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge className="w-fit capitalize">{profile.role}</Badge>
              <Badge
                variant="outline"
                className={`w-fit capitalize ${isVerified ? "border-green-300 text-green-700" : "border-yellow-300 text-yellow-700"}`}
              >
                {isVerified ? "✓ Verified" : profile.account_status || "Unverified"}
              </Badge>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/profile/update"><UserRoundPen className="mr-1 h-4 w-4" /> Edit Profile</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/materials"><Upload className="mr-1 h-4 w-4" /> Upload Material</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/profile/purchases"><CreditCard className="mr-1 h-4 w-4" /> My Purchases</Link>
            </Button>
            <Button size="sm" variant="outline" className="gap-1" onClick={copyEmail}>
              {copied ? <CheckCircle className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Email
            </Button>
            <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50 gap-1" onClick={handleLogout}>
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Info icon={Mail}     label="Email"       value={profile.email} />
          <Info icon={Phone}    label="Phone"       value={profile.phone || "Not set"} />
          <Info icon={Hash}     label="Enrollment"  value={enrollmentNumber || "Not set"} />
          <Info icon={BookOpen} label="Programme"   value={profile.programme || "Not set"} />
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={CreditCard}  label="Purchases"     value={dashboard?.purchases.length    || 0} href="/profile/purchases" />
        <StatCard icon={ShieldCheck} label="Subscriptions" value={dashboard?.subscriptions.length || 0} />
        <StatCard icon={Download}    label="Downloads"     value={dashboard?.downloads.length    || 0} href="/profile/purchases" />
      </div>

      {/* Quick actions strip */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Browse Materials", href: "/materials",        icon: BookOpen  },
          { label: "Grade Card",       href: "/gradecard",        icon: GraduationCap },
          { label: "Cart",             href: "/cart",             icon: ShoppingCart  },
          { label: "Assignments",      href: "/assignments",      icon: FileText   },
          { label: "Contact Support",  href: "/contact",          icon: HelpCircle },
        ].map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <a.icon className="h-3.5 w-3.5" />
            {a.label}
          </Link>
        ))}
      </div>

      {/* Quick Links grid */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Links</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "My Purchases",    href: "/profile/purchases", icon: CreditCard,    copy: "Invoices, paid materials and order history"   },
            { label: "My Materials",    href: "/profile/materials", icon: FileText,      copy: "Uploads, approvals and seller resources"       },
            { label: "Settings",        href: "/profile/settings",  icon: Settings,      copy: "Password, account and privacy options"         },
            { label: "Browse Resources",href: "/resources",         icon: BookOpen,      copy: "Find notes, assignments, papers and books"     },
            { label: "Cart",            href: "/cart",              icon: ShoppingCart,  copy: "Review saved materials before checkout"        },
            { label: "Support",         href: "/contact",           icon: HelpCircle,    copy: "Ask for help with payments or downloads"       },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-lg border border-gray-100 bg-gray-50 p-3 transition hover:border-blue-200 hover:bg-blue-50"
            >
              <div className="mb-2 flex items-center justify-between">
                <item.icon className="h-4 w-4 text-blue-600" />
                <ArrowRight className="h-4 w-4 text-gray-300 transition group-hover:translate-x-1 group-hover:text-blue-600" />
              </div>
              <p className="text-sm font-semibold text-gray-900">{item.label}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">{item.copy}</p>
            </Link>
          ))}
        </CardContent>
      </Card>

      {/* Account Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Account Activity</CardTitle>
          <Button asChild size="sm" variant="outline" className="gap-1">
            <Link href="/profile/purchases"><ExternalLink className="h-3.5 w-3.5" /> Full History</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {dashboard?.activity.length === 0 && (
            <p className="text-sm text-gray-500">No activity yet. Start by browsing materials!</p>
          )}
          {dashboard?.activity.slice(0, 5).map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-md bg-gray-50 p-3 text-sm">
              <span className="capitalize text-gray-700">{item.event_type.replaceAll("_", " ")}</span>
              <span className="text-xs text-gray-500">{new Date(item.created_at).toLocaleString("en-IN")}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function Info({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
      <div className="mb-1 flex items-center gap-2 text-xs text-gray-500">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, href }: {
  icon: React.ElementType; label: string; value: number; href?: string
}) {
  const inner = (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3 hover:border-blue-200 hover:bg-blue-50 transition-colors">
      <div className="mb-1 flex items-center gap-2 text-xs text-gray-500">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
  return href ? <Link href={href}>{inner}</Link> : <div>{inner}</div>
}


