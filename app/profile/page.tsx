"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Mail, Phone, Hash, BookOpen } from "lucide-react"

type UserProfile = {
  id: string
  firstName: string
  lastName: string | null
  email: string
  phone: string | null
  enrollmentNumber: string | null
  programme: string | null
  role: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/user/profile")
      .then((res) => {
        if (res.status === 401) {
          router.push("/signin")
          return null
        }
        return res.json()
      })
      .then((data) => setProfile(data?.user ?? null))
      .finally(() => setLoading(false))
  }, [router])

  if (loading) return <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
  if (!profile) return null

  const fullName = [profile.firstName, profile.lastName].filter(Boolean).join(" ")
  return (
    <Card className="border-gray-200 bg-white">
      <CardHeader>
        <CardTitle className="text-2xl">{fullName || "Profile"}</CardTitle>
        <Badge className="w-fit capitalize">{profile.role}</Badge>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        <Info icon={Mail} label="Email" value={profile.email} />
        <Info icon={Phone} label="Phone" value={profile.phone || "Not set"} />
        <Info icon={Hash} label="Enrollment" value={profile.enrollmentNumber || "Not set"} />
        <Info icon={BookOpen} label="Programme" value={profile.programme || "Not set"} />
      </CardContent>
    </Card>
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
