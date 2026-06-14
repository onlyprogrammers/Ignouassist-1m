"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function UpdateProfilePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const googleEnrollmentRequired = searchParams.get("googleEnrollmentRequired") === "1"
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [authProvider, setAuthProvider] = useState<string | null>(null)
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
        setPhotoUrl(user.photoUrl || null)
        setAuthProvider(user.authProvider || null)
      })
      .finally(() => setLoading(false))
  }, [router])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (googleEnrollmentRequired && !form.enrollmentNumber.trim()) {
      setMessage("Please add your IGNOU enrollment number before continuing.")
      return
    }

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
        {googleEnrollmentRequired && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Add your IGNOU enrollment number to complete Google sign-in and continue using your account.
          </div>
        )}
        {photoUrl && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <img src={photoUrl} alt="Google profile" className="h-14 w-14 rounded-full border border-slate-200 object-cover" />
            <div>
              <p className="text-sm font-semibold text-slate-900">Google profile photo saved</p>
              <p className="text-xs text-slate-500">This photo is linked to your account for faster sign-in.</p>
            </div>
          </div>
        )}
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
            <Input
              value={form.enrollmentNumber}
              onChange={(e) => setForm((p) => ({ ...p, enrollmentNumber: e.target.value }))}
              required={googleEnrollmentRequired}
              placeholder={googleEnrollmentRequired ? "Required for Google sign-in" : "Enter your enrollment number"}
            />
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
