import type { Metadata } from "next"
import Link from "next/link"
import { HelpCircle } from "lucide-react"

import { ResourceSectionPage } from "@/components/resource-section-page"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "IGNOU Student Support – Help Center",
  description: "Get help with IGNOU study materials, assignments, exams, and account support.",
  alternates: { canonical: "/support" },
}

export default function SupportPage() {
  return (
    <ResourceSectionPage
      title="Student Support"
      description="Help center, FAQs, contact options, and guides for common IGNOU student questions."
      icon={HelpCircle}
      badge="Support"
      status="live"
      features={["FAQ", "Contact form", "WhatsApp support", "Assignment help"]}
      relatedLinks={[
        { label: "FAQ", href: "/faq" },
        { label: "Contact Us", href: "/contact" },
        { label: "Grade Card Help", href: "/gradecard" },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "FAQ", desc: "Answers to common questions", href: "/faq" },
          { title: "Contact Us", desc: "Reach our support team", href: "/contact" },
          { title: "Assignment Status", desc: "Check submission status", href: "/assignment-status" },
          { title: "Grade Card", desc: "View your grades", href: "/gradecard" },
          { title: "Sell Materials", desc: "Upload and earn", href: "/materials" },
          { title: "AI Assistant", desc: "Get instant study help", href: "/ai-study-assistant" },
        ].map((item) => (
          <div key={item.href} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
            <Button asChild variant="link" className="mt-2 h-auto p-0">
              <Link href={item.href}>Get help →</Link>
            </Button>
          </div>
        ))}
      </div>
    </ResourceSectionPage>
  )
}
