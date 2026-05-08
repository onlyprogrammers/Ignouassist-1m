"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function UpdateProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    programme: "",
    enrollmentNumber: "",
  })

  useEffect(() => {
    fetch("/api/user/profile")
      .then((res) => {
        if (res.status === 401) {
          router.push("/signin")
          return null
        }
        return res.json()
      })
      .then((data) => {
        const user = data?.user
        if (!user) return
        setForm({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          phone: user.phone || "",
          programme: user.programme || "",
          enrollmentNumber: user.enrollmentNumber || "",
        })
      })
      .finally(() => setLoading(false))
  }, [router])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage("")
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setSaving(false)
    setMessage(res.ok ? "Profile updated successfully." : data.error || "Could not update profile")
  }

  if (loading) return <p className="text-sm text-gray-500">Loading profile...</p>

  return (
    <Card>
      <CardHeader>
        <CardTitle>Update Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <Field label="First name">
            <Input value={form.firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} required />
          </Field>
          <Field label="Last name">
            <Input value={form.lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} />
          </Field>
          <Field label="Phone">
            <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </Field>
          <Field label="Programme">
            <Input value={form.programme} onChange={(e) => setForm((p) => ({ ...p, programme: e.target.value }))} />
          </Field>
          <Field label="Enrollment number">
            <Input value={form.enrollmentNumber} onChange={(e) => setForm((p) => ({ ...p, enrollmentNumber: e.target.value }))} />
          </Field>
          <div className="sm:col-span-2 flex items-center gap-3">
            <Button disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
            {message && <p className="text-sm text-gray-600">{message}</p>}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  )
}
