"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, Mail, Phone, Hash, BookOpen, CreditCard, Download, ShieldCheck, Settings, ShoppingCart, Upload, FileText, UserRoundPen, HelpCircle, ArrowRight } from "lucide-react"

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
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/user/dashboard")
      .then((res) => {
        if (res.status === 401) {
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

  if (loading) return <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
  if (!profile) return null

  const firstName = profile.firstName || profile.first_name || ""
  const lastName = profile.lastName || profile.last_name || ""
  const enrollmentNumber = profile.enrollmentNumber || profile.enrollment_number || ""
  const fullName = [firstName, lastName].filter(Boolean).join(" ")
  return (
    <div className="space-y-5">
      <Card className="border-gray-200 bg-white">
        <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-2xl">{fullName || "Profile"}</CardTitle>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge className="w-fit capitalize">{profile.role}</Badge>
              <Badge variant="outline" className="w-fit capitalize">
                {profile.email_verified_at ? "Verified" : profile.account_status || "Unverified"}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" variant="outline">
              <Link href="/profile/update"><UserRoundPen className="mr-1 h-4 w-4" /> Edit</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/profile/materials"><Upload className="mr-1 h-4 w-4" /> Upload</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <Info icon={Mail} label="Email" value={profile.email} />
          <Info icon={Phone} label="Phone" value={profile.phone || "Not set"} />
          <Info icon={Hash} label="Enrollment" value={enrollmentNumber || "Not set"} />
          <Info icon={BookOpen} label="Programme" value={profile.programme || "Not set"} />
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Info icon={CreditCard} label="Purchases" value={String(dashboard?.purchases.length || 0)} />
        <Info icon={ShieldCheck} label="Subscriptions" value={String(dashboard?.subscriptions.length || 0)} />
        <Info icon={Download} label="Downloads" value={String(dashboard?.downloads.length || 0)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Links</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "My Purchases", href: "/profile/purchases", icon: CreditCard, copy: "Invoices, paid materials and order history" },
            { label: "My Materials", href: "/profile/materials", icon: FileText, copy: "Uploads, approvals and seller resources" },
            { label: "Settings", href: "/profile/settings", icon: Settings, copy: "Password, account and privacy options" },
            { label: "Browse Resources", href: "/resources", icon: BookOpen, copy: "Find notes, assignments, papers and books" },
            { label: "Cart", href: "/cart", icon: ShoppingCart, copy: "Review saved materials before checkout" },
            { label: "Support", href: "/contact", icon: HelpCircle, copy: "Ask for help with payments or downloads" },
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

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {dashboard?.activity.length === 0 && <p className="text-sm text-gray-500">No activity yet.</p>}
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
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  )
}
