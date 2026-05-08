"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function ProfileSettingsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function logout() {
    setLoading(true)
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-lg border p-3">
          <p className="text-sm font-medium text-gray-800">Session</p>
          <p className="text-xs text-gray-500 mt-1">Log out from your current account securely.</p>
          <Button variant="outline" className="mt-3" onClick={logout} disabled={loading}>
            {loading ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
