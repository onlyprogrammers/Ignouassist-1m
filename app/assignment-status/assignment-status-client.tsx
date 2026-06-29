"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ResourceSectionPage } from "@/components/resource-section-page"
import { ClipboardList } from "lucide-react"

export default function AssignmentStatusClient() {
  const [enrollmentno, setEnrollmentno] = useState("")
  const [program, setProgram] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [html, setHtml] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setHtml(null)

    try {
      const res = await fetch("/api/assignment-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enrollmentno: enrollmentno.trim(), program: program.trim().toUpperCase() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to fetch status")
      setHtml(data.html)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <ResourceSectionPage
      title="IGNOU Assignment Status"
      description="Check whether IGNOU has received and processed your assignment submissions."
      icon={ClipboardList}
      badge="Exam Resource"
      status="live"
      features={["Live IGNOU lookup", "Enrollment-based check", "All programmes"]}
      relatedLinks={[
        { label: "Grade Card", href: "/gradecard" },
        { label: "All Exam Resources", href: "/exam-resources" },
      ]}
      officialLink={{
        label: "Official IGNOU portal",
        href: "https://www.ignou.ac.in",
      }}
    >
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="enrollment">Enrollment Number</Label>
            <Input
              id="enrollment"
              placeholder="e.g. 2200513977"
              value={enrollmentno}
              onChange={(e) => setEnrollmentno(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="program">Programme Code</Label>
            <Input
              id="program"
              placeholder="e.g. BCA"
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Checking...
              </>
            ) : (
              "Check Assignment Status"
            )}
          </Button>
        </form>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {html && (
          <div
            className="prose prose-sm mt-6 max-w-none overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-4"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </div>
    </ResourceSectionPage>
  )
}
