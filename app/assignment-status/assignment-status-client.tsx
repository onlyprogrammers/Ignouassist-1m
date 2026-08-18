"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ResourceSectionPage } from "@/components/resource-section-page"
import { ClipboardList } from "lucide-react"
import { Badge } from "@/components/ui/badge"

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
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Check your assignment status</h3>
                <p className="mt-1 text-sm text-slate-500">Enter your enrollment number and programme code to see the latest status from IGNOU.</p>
              </div>
              <Badge className="bg-emerald-50 text-emerald-700">Live</Badge>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <Label htmlFor="enrollment">Enrollment Number</Label>
                <Input
                  id="enrollment"
                  placeholder="e.g. 2200513977"
                  value={enrollmentno}
                  onChange={(e) => setEnrollmentno(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="program">Programme Code</Label>
                <Input
                  id="program"
                  placeholder="e.g. BCA"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center gap-3">
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    "Check Assignment Status"
                  )}
                </Button>
                <a
                  href="https://www.ignou.ac.in"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm hover:shadow"
                >
                  Official portal
                </a>
              </div>

              {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            </form>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-md">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-700">Status Preview</h4>
              <span className="text-xs text-slate-400">Live lookup</span>
            </div>

            {!html && (
              <div className="mt-6 flex flex-col items-center justify-center gap-4 py-10 text-center">
                <ClipboardList className="h-12 w-12 text-blue-600" />
                <p className="max-w-sm text-sm text-slate-600">Enter your details to view the assignment transmission status here. Results appear below once available.</p>
                <div className="mt-2 flex gap-2">
                  <a
                    href="/materials"
                    className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Browse materials
                  </a>
                  <a href="/support" className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Need help?</a>
                </div>
              </div>
            )}

            {html && (
              <div className="assignment-status-preview prose mt-6 max-w-none overflow-x-auto rounded-lg border border-slate-200 bg-white p-4 shadow-sm" dangerouslySetInnerHTML={{ __html: html }} />
            )}
          </div>
        </div>
      </div>
    </ResourceSectionPage>
  )
}
