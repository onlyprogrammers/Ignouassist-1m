'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  MessageSquare, Loader2, X, Send, Trash2, Clock,
  CheckCircle, AlertCircle, ChevronDown, Search,
  User, Mail, Tag, Calendar, Flag, Reply, Eye,
  RefreshCw, Filter,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { appToast } from '@/components/app-toast'

/* ─── Types ──────────────────────────────────────────────────────────────── */
type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
type Priority = 'low' | 'normal' | 'high' | 'urgent'
type Category = 'general' | 'assignment' | 'payment' | 'technical' | 'account' | 'other'

interface Ticket {
  id: string
  name: string
  email: string
  subject: string
  category: Category
  status: TicketStatus
  priority: Priority
  has_reply: boolean
  created_at: string
  updated_at: string
}

interface TicketDetail extends Ticket {
  user_id: string | null
  message: string
  admin_reply: string | null
  admin_replied_at: string | null
  admin_replied_by: string | null
  ip_address: string | null
}

interface Counts {
  open: string
  in_progress: string
  resolved: string
  closed: string
  total: string
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const STATUS_CONFIG: Record<TicketStatus, { label: string; cls: string; icon: React.ElementType }> = {
  open:        { label: 'Open',        cls: 'bg-blue-900/40 text-blue-300 border-blue-700',   icon: AlertCircle  },
  in_progress: { label: 'In Progress', cls: 'bg-yellow-900/40 text-yellow-300 border-yellow-700', icon: Clock },
  resolved:    { label: 'Resolved',    cls: 'bg-green-900/40 text-green-300 border-green-700', icon: CheckCircle },
  closed:      { label: 'Closed',      cls: 'bg-slate-700 text-slate-400 border-slate-600',   icon: X          },
}

const PRIORITY_CONFIG: Record<Priority, { label: string; cls: string }> = {
  low:    { label: 'Low',    cls: 'bg-slate-800 text-slate-400 border-slate-600'    },
  normal: { label: 'Normal', cls: 'bg-slate-800 text-slate-300 border-slate-600'    },
  high:   { label: 'High',   cls: 'bg-orange-900/40 text-orange-300 border-orange-700' },
  urgent: { label: 'Urgent', cls: 'bg-red-900/40 text-red-300 border-red-700'       },
}

const CATEGORY_LABELS: Record<Category, string> = {
  general: 'General', assignment: 'Assignment', payment: 'Payment',
  technical: 'Technical', account: 'Account', other: 'Other',
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

/* ─── Detail Panel ───────────────────────────────────────────────────────── */
function TicketDetailPanel({
  ticketId,
  onClose,
  onUpdated,
}: {
  ticketId: string
  onClose: () => void
  onUpdated: (t: Ticket) => void
}) {
  const [ticket, setTicket] = useState<TicketDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [reply, setReply] = useState('')
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<TicketStatus | ''>('')
  const [priority, setPriority] = useState<Priority | ''>('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetch(`/api/admin/support?id=${ticketId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.ticket) {
          setTicket(d.ticket)
          setStatus(d.ticket.status)
          setPriority(d.ticket.priority)
          if (d.ticket.admin_reply) setReply(d.ticket.admin_reply)
        }
      })
      .finally(() => setLoading(false))
  }, [ticketId])

  // Escape key
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])

  async function handleSave() {
    if (!ticket) return
    setSending(true)
    try {
      const body: Record<string, unknown> = { id: ticket.id }
      if (status && status !== ticket.status) body.status = status
      if (priority && priority !== ticket.priority) body.priority = priority
      if (reply.trim() && reply.trim() !== ticket.admin_reply) body.reply = reply.trim()

      const res = await fetch('/api/admin/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) {
        appToast.error(data.error ?? 'Failed to update ticket')
        return
      }
      setTicket((prev) => prev ? { ...prev, ...data.ticket } : prev)
      onUpdated({ ...ticket, ...data.ticket } as Ticket)
      appToast.success('Ticket updated successfully')
    } catch {
      appToast.error('Network error — try again')
    } finally {
      setSending(false)
    }
  }

  async function handleDelete() {
    if (!ticket || !confirm('Permanently delete this ticket? This cannot be undone.')) return
    setDeleting(true)
    await fetch(`/api/admin/support?id=${ticket.id}`, { method: 'DELETE' })
    appToast.success('Ticket deleted')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-950 shadow-2xl flex flex-col max-h-[calc(100vh-2rem)] overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-700 bg-slate-900 shrink-0">
          <div className="min-w-0 flex-1">
            {ticket && (
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                <Badge variant="outline" className={`text-xs ${STATUS_CONFIG[ticket.status].cls}`}>
                  {STATUS_CONFIG[ticket.status].label}
                </Badge>
                <Badge variant="outline" className={`text-xs ${PRIORITY_CONFIG[ticket.priority].cls}`}>
                  {PRIORITY_CONFIG[ticket.priority].label}
                </Badge>
                <Badge variant="outline" className="text-xs border-slate-600 text-slate-400 capitalize">
                  {CATEGORY_LABELS[ticket.category]}
                </Badge>
              </div>
            )}
            <h2 className="text-base font-bold text-white truncate">
              {loading ? 'Loading…' : (ticket?.subject ?? 'Ticket not found')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-blue-400" />
          </div>
        ) : !ticket ? (
          <div className="px-5 py-10 text-center text-slate-500 text-sm">Ticket not found.</div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {/* Sender info */}
            <div className="grid grid-cols-2 gap-3 px-5 py-4 border-b border-slate-800">
              {[
                { icon: User,     label: 'Name',     value: ticket.name },
                { icon: Mail,     label: 'Email',    value: ticket.email },
                { icon: Tag,      label: 'Category', value: CATEGORY_LABELS[ticket.category] },
                { icon: Calendar, label: 'Received', value: fmtDate(ticket.created_at) },
              ].map((f) => (
                <div key={f.label} className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mb-1 uppercase tracking-wide">
                    <f.icon className="h-3 w-3" /> {f.label}
                  </div>
                  <p className="text-sm font-medium text-white truncate">{f.value}</p>
                </div>
              ))}
            </div>

            {/* Message */}
            <div className="px-5 py-4 border-b border-slate-800">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Student Message</p>
              <div className="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{ticket.message}</p>
              </div>
            </div>

            {/* Existing reply */}
            {ticket.admin_reply && (
              <div className="px-5 py-4 border-b border-slate-800">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Previous Reply</p>
                <div className="rounded-lg border border-green-800/40 bg-green-950/30 p-4">
                  <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{ticket.admin_reply}</p>
                  {ticket.admin_replied_at && (
                    <p className="mt-2 text-[10px] text-slate-500">
                      Sent by {ticket.admin_replied_by ?? 'admin'} · {fmtDate(ticket.admin_replied_at)}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="px-5 py-4 space-y-4">
              {/* Status + Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5 block">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TicketStatus)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-slate-500"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5 block">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-slate-500"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Reply box */}
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5 block">
                  Admin Reply
                </label>
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write your reply to the student here…"
                  rows={5}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 resize-none placeholder:text-slate-600"
                />
                <p className="mt-1 text-[10px] text-slate-600">
                  Saving a reply will auto-mark the ticket as Resolved if currently Open or In Progress.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer actions */}
        {ticket && !loading && (
          <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-slate-700 bg-slate-900 shrink-0">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-1.5 rounded-lg border border-red-900 px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-900/20 disabled:opacity-50"
            >
              {deleting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
              Delete
            </button>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="rounded-lg border border-slate-700 px-4 py-1.5 text-sm text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={sending}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                {reply.trim() ? 'Send Reply & Save' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function AdminSupportPage() {
  const router = useRouter()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [counts, setCounts] = useState<Counts>({ open: '0', in_progress: '0', resolved: '0', closed: '0', total: '0' })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('open')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        category: categoryFilter,
        ...(search.trim() ? { search: search.trim() } : {}),
      })
      const res = await fetch(`/api/admin/support?${params}`)
      if (res.status === 401) { router.push('/admin'); return }
      const data = await res.json()
      if (data.tickets) setTickets(data.tickets)
      if (data.counts) setCounts(data.counts)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, categoryFilter, search, router])

  useEffect(() => { load() }, [load])

  const handleUpdated = useCallback((updated: Ticket) => {
    setTickets((prev) => prev.map((t) => t.id === updated.id ? { ...t, ...updated } : t))
    // Refresh counts
    fetch('/api/admin/support')
      .then((r) => r.json())
      .then((d) => { if (d.counts) setCounts(d.counts) })
  }, [])

  const statusTabs: { key: string; label: string; count: string }[] = [
    { key: 'open',        label: 'Open',        count: counts.open },
    { key: 'in_progress', label: 'In Progress',  count: counts.in_progress },
    { key: 'resolved',    label: 'Resolved',     count: counts.resolved },
    { key: 'closed',      label: 'Closed',       count: counts.closed },
    { key: 'all',         label: 'All',          count: counts.total },
  ]

  const categories = ['all', 'general', 'assignment', 'payment', 'technical', 'account', 'other']

  return (
    <>
      {selectedId && (
        <TicketDetailPanel
          ticketId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdated={handleUpdated}
        />
      )}

      <div className="px-4 py-6 lg:px-8 lg:py-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-orange-400" /> Support Tickets
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Manage student inquiries and support requests
            </p>
          </div>
          <button
            onClick={load}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: 'Open',        value: counts.open,        color: 'text-blue-400',   icon: AlertCircle  },
            { label: 'In Progress', value: counts.in_progress, color: 'text-yellow-400', icon: Clock        },
            { label: 'Resolved',    value: counts.resolved,    color: 'text-green-400',  icon: CheckCircle  },
            { label: 'Closed',      value: counts.closed,      color: 'text-slate-400',  icon: X            },
            { label: 'Total',       value: counts.total,       color: 'text-white',      icon: MessageSquare },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
              <s.icon className={`h-4 w-4 mb-2 ${s.color}`} />
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status tabs */}
          <div className="flex flex-wrap gap-1.5">
            {statusTabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setStatusFilter(t.key)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === t.key
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${statusFilter === t.key ? 'bg-white/20' : 'bg-slate-800'}`}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>

          {/* Category filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white outline-none focus:border-slate-500"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All Categories' : CATEGORY_LABELS[c as Category]}
              </option>
            ))}
          </select>

          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, subject…"
              className="pl-8 bg-slate-900 border-slate-700 text-white text-xs placeholder:text-slate-500 h-8"
            />
          </div>
        </div>

        {/* Tickets list */}
        <div className="rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-700">
            <MessageSquare className="h-4 w-4 text-orange-400" />
            <h2 className="font-semibold text-sm">
              {statusFilter === 'all' ? 'All Tickets' : `${statusTabs.find(t => t.key === statusFilter)?.label} Tickets`}
            </h2>
            <Badge variant="outline" className="ml-auto border-slate-600 text-slate-400 text-xs">
              {tickets.length} shown
            </Badge>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-blue-400" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <MessageSquare className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No tickets found.</p>
              {statusFilter !== 'all' && (
                <p className="text-slate-600 text-xs mt-1">Try switching to "All" to see all tickets.</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-800">
              {tickets.map((ticket) => {
                const statusCfg = STATUS_CONFIG[ticket.status]
                const priorityCfg = PRIORITY_CONFIG[ticket.priority]
                const StatusIcon = statusCfg.icon

                return (
                  <div
                    key={ticket.id}
                    className="px-5 py-4 hover:bg-slate-800/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedId(ticket.id)}
                  >
                    <div className="flex items-start gap-4">
                      {/* Priority indicator */}
                      <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        ticket.priority === 'urgent' ? 'bg-red-400' :
                        ticket.priority === 'high'   ? 'bg-orange-400' :
                        ticket.priority === 'normal' ? 'bg-blue-400' : 'bg-slate-600'
                      }`} />

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <p className="font-semibold text-sm text-white truncate max-w-xs">
                            {ticket.subject}
                          </p>
                          <Badge variant="outline" className={`text-[10px] shrink-0 ${statusCfg.cls}`}>
                            <StatusIcon className="h-2.5 w-2.5 mr-1" />
                            {statusCfg.label}
                          </Badge>
                          <Badge variant="outline" className={`text-[10px] shrink-0 ${priorityCfg.cls}`}>
                            {priorityCfg.label}
                          </Badge>
                          {ticket.has_reply && (
                            <Badge variant="outline" className="text-[10px] border-green-800 text-green-400">
                              <Reply className="h-2.5 w-2.5 mr-1" /> Replied
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" /> {ticket.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" /> {ticket.email}
                          </span>
                          <span className="flex items-center gap-1">
                            <Tag className="h-3 w-3" /> {CATEGORY_LABELS[ticket.category]}
                          </span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <Clock className="h-3 w-3" /> {timeAgo(ticket.created_at)}
                          </span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="shrink-0 flex items-center gap-1.5">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedId(ticket.id) }}
                          className="flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-blue-500 hover:text-blue-300 transition-colors"
                        >
                          <Eye className="h-3 w-3" /> View
                        </button>
                        {ticket.status === 'open' && (
                          <button
                            onClick={async (e) => {
                              e.stopPropagation()
                              await fetch('/api/admin/support', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: ticket.id, status: 'in_progress' }),
                              })
                              setTickets((prev) => prev.map((t) => t.id === ticket.id ? { ...t, status: 'in_progress' } : t))
                              appToast.success('Marked as In Progress')
                            }}
                            className="flex items-center gap-1 rounded-lg border border-yellow-800 px-2.5 py-1.5 text-[11px] font-semibold text-yellow-400 hover:bg-yellow-900/20 transition-colors"
                          >
                            <Clock className="h-3 w-3" /> Progress
                          </button>
                        )}
                        {(ticket.status === 'open' || ticket.status === 'in_progress') && (
                          <button
                            onClick={async (e) => {
                              e.stopPropagation()
                              await fetch('/api/admin/support', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: ticket.id, status: 'resolved' }),
                              })
                              setTickets((prev) => prev.map((t) => t.id === ticket.id ? { ...t, status: 'resolved' } : t))
                              appToast.success('Ticket resolved')
                            }}
                            className="flex items-center gap-1 rounded-lg border border-green-800 px-2.5 py-1.5 text-[11px] font-semibold text-green-400 hover:bg-green-900/20 transition-colors"
                          >
                            <CheckCircle className="h-3 w-3" /> Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
