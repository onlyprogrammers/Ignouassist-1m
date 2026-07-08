'use client'

import { useState } from 'react'
import Link from 'next/link'
import { previousPapersPath } from '@/lib/previous-paper-routes'
import { SlidingNavbar } from '@/components/sliding-navbar'
import Footer from '@/components/ui/footer'
import {
  Phone, Mail, MapPin, Clock, MessageCircle,
  Send, CheckCircle, Loader2, AlertCircle,
  ChevronDown, ChevronUp, Copy,
} from 'lucide-react'

/* ─── Types ──────────────────────────────────────────────────────────────── */
type Category = 'general' | 'assignment' | 'payment' | 'technical' | 'account' | 'other'
type Priority  = 'normal' | 'high' | 'urgent'

interface FormState {
  name: string
  email: string
  subject: string
  category: Category
  priority: Priority
  message: string
}

/* ─── FAQ data ───────────────────────────────────────────────────────────── */
const faqs = [
  { q: 'How quickly do you respond?', a: 'We respond within 2-4 hours during business hours. For urgent matters, use the Urgent priority on the form or call us directly.' },
  { q: 'Do you provide 24/7 support?', a: 'Email tickets are accepted 24/7. Phone and WhatsApp support runs Monday-Saturday, 9 AM - 8 PM IST.' },
  { q: 'Can I track my support ticket?', a: 'Yes. Once submitted, you will receive a ticket ID. Use the Track Ticket link in the confirmation to check your status anytime.' },
  { q: 'Can I get a refund?', a: 'We offer a 7-day money-back guarantee for premium services. Raise a Payment ticket and we will process it promptly.' },
  { q: 'Do you help with all IGNOU programs?', a: 'Yes, we support all IGNOU UG, PG, diploma, and certificate programmes including BCA, MCA, BA, B.Com, MBA and more.' },
  { q: 'What if my issue is urgent?', a: 'Select "Urgent" priority when submitting. Urgent tickets are prioritised and typically handled within 1-2 hours during business hours.' },
]

/* ─── Sub-components ─────────────────────────────────────────────────────── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <span className="font-semibold text-gray-900 text-sm">{q}</span>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400 shrink-0" /> : <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" />}
      </button>
      {open && (
        <div className="border-t border-gray-100 px-5 py-4">
          <p className="text-sm text-gray-600 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function ContactPage() {
  const [form, setForm] = useState<FormState>({
    name: '', email: '', subject: '',
    category: 'general', priority: 'normal', message: '',
  })
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState<{ id: string | null } | null>(null)
  const [apiError, setApiError] = useState('')
  const [copied, setCopied] = useState(false)

  function set(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  function validate(): boolean {
    const e: Partial<FormState> = {}
    if (!form.name.trim() || form.name.trim().length < 2)   e.name    = 'Name must be at least 2 characters'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address'
    if (!form.subject.trim() || form.subject.trim().length < 3) e.subject = 'Subject must be at least 3 characters'
    if (!form.message.trim() || form.message.trim().length < 10) e.message = 'Message must be at least 10 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setApiError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        setApiError(data.error ?? 'Something went wrong. Please try again.')
      } else {
        setSubmitted({ id: data.id })
        setForm({ name: '', email: '', subject: '', category: 'general', priority: 'normal', message: '' })
      }
    } catch {
      setApiError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function copyId() {
    if (!submitted?.id) return
    navigator.clipboard.writeText(submitted.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <SlidingNavbar />

      {/* Hero */}
      <section className="py-8 px-4 text-center">
        <div className="mx-auto max-w-2xl">
          <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-2">Contact &amp; Support</h1>
          <p className="text-sm md:text-base text-gray-500">
            Have a question or issue? Submit a ticket and we'll reply within a few hours.
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="pb-12 px-4">
        <div className="mx-auto max-w-5xl grid lg:grid-cols-[1fr_360px] gap-8">

          {/* ── Form card ── */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            {submitted ? (
              /* ── Success state ── */
              <div className="flex flex-col items-center py-10 text-center gap-4">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">Message sent!</h2>
                  <p className="text-sm text-gray-500">
                    We'll reply to <strong>{form.email || 'your email'}</strong> within a few hours.
                  </p>
                </div>

                {submitted.id && (
                  <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wide">Ticket ID</p>
                    <div className="flex items-center justify-between gap-3">
                      <code className="text-sm font-mono text-gray-800 truncate">{submitted.id}</code>
                      <button
                        onClick={copyId}
                        className="shrink-0 flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-xs text-gray-600 hover:bg-gray-100 transition"
                      >
                        {copied ? <CheckCircle className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] text-gray-400">
                      Save this ID to check your ticket status later.
                    </p>
                  </div>
                )}

                <button
                  onClick={() => setSubmitted(null)}
                  className="rounded-xl border border-gray-200 px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
                >
                  Submit another message
                </button>
              </div>
            ) : (
              /* ── Form ── */
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Send us a message</h2>
                  <p className="text-xs text-gray-500 mt-0.5">We'll reply to your email — usually within a few hours.</p>
                </div>

                {apiError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {apiError}
                  </div>
                )}

                {/* Name + Email */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Full Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="Rahul Sharma"
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${errors.name ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-blue-400'}`}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Email Address <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => set('email', e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${errors.email ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-blue-400'}`}
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                  </div>
                </div>

                {/* Category + Priority */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => set('category', e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 bg-white"
                    >
                      <option value="general">General Inquiry</option>
                      <option value="assignment">Assignment Help</option>
                      <option value="payment">Payment / Billing</option>
                      <option value="technical">Technical Issue</option>
                      <option value="account">Account / Login</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Priority</label>
                    <select
                      value={form.priority}
                      onChange={(e) => set('priority', e.target.value)}
                      className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 bg-white"
                    >
                      <option value="normal">Normal</option>
                      <option value="high">High — needs attention soon</option>
                      <option value="urgent">Urgent — time-sensitive</option>
                    </select>
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Subject <span className="text-red-400">*</span>
                  </label>
                  <input
                    value={form.subject}
                    onChange={(e) => set('subject', e.target.value)}
                    placeholder="e.g. Assignment not downloading"
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500/20 ${errors.subject ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-blue-400'}`}
                  />
                  {errors.subject && <p className="mt-1 text-xs text-red-500">{errors.subject}</p>}
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Message <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) => set('message', e.target.value)}
                    placeholder="Describe your issue or question in detail…"
                    rows={5}
                    className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition resize-none focus:ring-2 focus:ring-blue-500/20 ${errors.message ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-blue-400'}`}
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message}</p>}
                  <p className="mt-1 text-[10px] text-gray-400">{form.message.length} / 4000 characters</p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</>
                  ) : (
                    <><Send className="h-4 w-4" /> Send Message</>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* ── Sidebar ── */}
          <div className="space-y-4">
            {/* Contact info */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Get in Touch</h3>
              <div className="space-y-4">
                {[
                  { icon: Phone,         color: 'bg-blue-50 text-blue-600',   label: 'Phone Support',   value: '+91 9876543210', sub: 'Mon–Sat, 9 AM – 8 PM' },
                  { icon: Mail,          color: 'bg-green-50 text-green-600', label: 'Email Support',   value: 'support@ignoustudyguide.com', sub: 'Replied within 4 hours' },
                  { icon: MessageCircle, color: 'bg-purple-50 text-purple-600', label: 'WhatsApp',      value: '+91 9876543210', sub: 'Quick replies via chat' },
                  { icon: MapPin,        color: 'bg-red-50 text-red-500',     label: 'Office',          value: 'New Delhi, India', sub: '' },
                ].map((item) => (
                  <div key={item.label} className="flex items-start gap-3">
                    <div className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${item.color}`}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-700">{item.label}</p>
                      <p className="text-sm text-gray-800">{item.value}</p>
                      {item.sub && <p className="text-[11px] text-gray-400">{item.sub}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Support hours */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-3">Support Hours</h3>
              <div className="space-y-2">
                {[
                  { day: 'Monday – Friday', hours: '9 AM – 8 PM', active: true },
                  { day: 'Saturday',        hours: '10 AM – 6 PM', active: true },
                  { day: 'Sunday',          hours: 'Closed', active: false },
                ].map((row) => (
                  <div key={row.day} className="flex items-center justify-between text-sm">
                    <span className={`flex items-center gap-1.5 text-xs ${row.active ? 'text-gray-700' : 'text-gray-400'}`}>
                      <Clock className="h-3 w-3" /> {row.day}
                    </span>
                    <span className={`text-xs font-medium ${row.active ? 'text-gray-900' : 'text-gray-400'}`}>{row.hours}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick links */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-3">Quick Links</h3>
              <div className="space-y-2">
                {[
                  { href: '/faq',          label: 'Frequently Asked Questions' },
                  { href: '/assignments',  label: 'Assignment Help'            },
                  { href: '/gradecard',    label: 'Grade Card Lookup'          },
                  { href: previousPapersPath, label: 'Previous Year Papers'     },
                ].map((link) => (
                  <Link key={link.href} href={link.href} className="block text-sm text-blue-600 hover:underline">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ section */}
      <section className="py-10 px-4 bg-gray-50">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <FaqItem key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 px-4 bg-blue-600 text-white">
        <div className="mx-auto max-w-xl text-center">
          <h3 className="text-xl md:text-2xl font-bold mb-2">Still need help?</h3>
          <p className="text-sm opacity-80 mb-5">Our expert team is ready to assist with any IGNOU query</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="tel:+919876543210"
              className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              Call: +91 9876543210
            </a>
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-white/60 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
