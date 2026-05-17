"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/components/auth-provider"

type ActiveSession = {
  id: string
  ip_address: string | null
  user_agent: string | null
  last_seen_at: string
  expires_at: string
  current: boolean
}

export default function ProfileSettingsPage() {
  const router = useRouter()
  const { logout: logoutUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [sessions, setSessions] = useState<ActiveSession[]>([])
  const [passwordMessage, setPasswordMessage] = useState("")
  const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    fetch("/api/auth/sessions")
      .then((res) => res.json())
      .then((data) => setSessions(data.sessions || []))
  }, [])

  async function logout() {
    setLoading(true)
    await logoutUser()
    router.push("/")
    router.refresh()
  }

  async function logoutDevice(sessionId: string) {
    await fetch("/api/auth/sessions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
    setSessions((items) => items.filter((item) => item.id !== sessionId))
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const newPassword = String(formData.get("newPassword") || "")
    const confirmPassword = String(formData.get("confirmPassword") || "")

    if (newPassword !== confirmPassword) {
      setPasswordMessage("Passwords do not match")
      return
    }

    setPasswordLoading(true)
    setPasswordMessage("")
    const response = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: formData.get("currentPassword"),
        newPassword,
      }),
    })
    const data = await response.json()
    setPasswordLoading(false)
    setPasswordMessage(data.message || data.error || "Password updated")
    if (response.ok) {
      router.push("/signin")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={changePassword} className="rounded-lg border p-3">
          <p className="text-sm font-medium text-gray-800">Change Password</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label htmlFor="currentPassword">Current</Label>
              <Input id="currentPassword" name="currentPassword" type="password" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="newPassword">New</Label>
              <Input id="newPassword" name="newPassword" type="password" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="confirmPassword">Confirm</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" required />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button variant="outline" disabled={passwordLoading}>
              {passwordLoading ? "Saving..." : "Update Password"}
            </Button>
            {passwordMessage && <p className="text-sm text-gray-600">{passwordMessage}</p>}
          </div>
        </form>

        <div className="rounded-lg border p-3">
          <p className="text-sm font-medium text-gray-800">Active Devices</p>
          <div className="mt-3 space-y-2">
            {sessions.length === 0 && <p className="text-xs text-gray-500">No active sessions found.</p>}
            {sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between gap-3 rounded-md bg-gray-50 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-gray-800">
                    {session.current ? "This device" : session.user_agent || "Unknown device"}
                  </p>
                  <p className="text-xs text-gray-500">
                    Last active {new Date(session.last_seen_at).toLocaleString("en-IN")}
                    {session.ip_address ? ` - ${session.ip_address}` : ""}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => logoutDevice(session.id)}>
                  Logout
                </Button>
              </div>
            ))}
          </div>
        </div>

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
