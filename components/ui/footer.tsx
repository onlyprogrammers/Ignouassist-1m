import Link from "next/link"
import {
  ArrowRight,
  Facebook,
  GraduationCap,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Youtube,
  Send,
} from "lucide-react"
import { previousPapersPath } from "@/lib/previous-paper-routes"

const quickLinks = [
  { label: "Assignments", href: "/assignments" },
  { label: "Notes", href: "/notes" },
  { label: "Books", href: "/study-materials" },
  { label: "Question Papers", href: previousPapersPath },
  { label: "Results", href: "/results" },
  { label: "Grade Card", href: "/gradecard" },
  { label: "Admission", href: "/admissions" },
  { label: "Exam Form", href: "/exam-resources" },
  { label: "Blog", href: "/blog" },
]

const supportLinks = [
  { label: "Support", href: "/support" },
  { label: "Privacy Policy", href: "/faq" },
  { label: "Refund Policy", href: "/faq" },
  { label: "Terms", href: "/faq" },
  { label: "Disclaimer", href: "/faq" },
]

const popularSubjects = ["BCS-011", "BCS-012", "MCS-011", "MCS-012"]

const socialLinks = [
  { label: "Facebook", href: "/contact", icon: Facebook },
  { label: "Instagram", href: "/contact", icon: Instagram },
  { label: "YouTube", href: "/contact", icon: Youtube },
  { label: "WhatsApp", href: "https://chat.whatsapp.com/C2yw9ip0bleAe7Y4Y9KU6L", icon: MessageCircle },
  { label: "Telegram", href: "https://t.me/ignoustudyguide", icon: Send },
]

export default function Footer() {
  return (
    <footer className="relative bg-gray-900 px-4 py-10 text-white">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-5 md:gap-8">
          <div className="col-span-2 md:col-span-2">
            <div className="mb-4 flex items-center space-x-3">
              <GraduationCap className="h-7 w-7 text-blue-400" />
              <span className="text-xl font-bold">Ignou Study Guide</span>
            </div>
            <p className="mb-4 max-w-md text-sm leading-relaxed text-gray-400">
              Your trusted partner for IGNOU academic success. Quality study materials, expert guidance,
              and comprehensive support to help you achieve your educational goals.
            </p>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1.5 text-xs font-semibold text-green-200">
              <ShieldCheck className="h-4 w-4" />
              Verified IGNOU study resources
            </div>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
              <span className="ml-2 text-xs text-gray-400">4.8/5 (2,500+ reviews)</span>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-base font-semibold">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="flex items-center space-x-2 text-sm transition-colors hover:text-white">
                    <ArrowRight className="h-3 w-3" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-base font-semibold">Support</h4>
            <ul className="space-y-2 text-gray-400">
              {supportLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="flex items-center space-x-2 text-sm transition-colors hover:text-white">
                    <ArrowRight className="h-3 w-3" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-base font-semibold">Popular Subjects</h4>
            <div className="mb-5 flex flex-wrap gap-2">
              {popularSubjects.map((subject) => (
                <Link
                  key={subject}
                  href={`/search?q=${encodeURIComponent(subject)}`}
                  className="rounded-full border border-gray-700 px-2.5 py-1 text-xs font-semibold text-gray-300 transition hover:border-blue-400 hover:text-white"
                >
                  {subject}
                </Link>
              ))}
            </div>

            <h4 className="mb-3 text-base font-semibold">Contact Info</h4>
            <div className="space-y-3 text-sm text-gray-400">
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-blue-400" />
                <span>+91 9876543210</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-green-400" />
                <span>support@ignoustudyguide.com</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-purple-400" />
                <span>New Delhi, India</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-gray-800 pt-6 text-sm text-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Ignou Study Guide. All rights reserved.</p>
          <div className="flex items-center gap-3">
            {socialLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-label={item.label}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:border-blue-400 hover:text-white"
              >
                <item.icon className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
