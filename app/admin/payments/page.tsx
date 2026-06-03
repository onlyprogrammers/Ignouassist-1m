'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CreditCard, IndianRupee, Loader2, TrendingUp, CheckCircle,
  Clock, XCircle, X, Eye, Copy, RefreshCw, Calendar, Mail,
  AlertTriangle, FileText,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { appToast } from '@/components/app-toast'

type Payment = {
  id: string
  user_email: string | null
  material_title: string | null
  amount_paise: number
  currency: string
  status: string
  created_at: string
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    completed: 'bg-green-900/50 text-green-300 border-green-700',
    paid:      'bg-green-900/50 text-green-300 border-green-700',
    created:   'bg-yellow-900/50 text-yellow-300 border-yellow-700',
    pending:   'bg-yellow-900/50 text-yellow-300 border-yellow-700',
    failed:    'bg-red-900/50 text-red-300 border-red-700',
    cancelled: 'bg-slate-700 text-slate-300 border-slate-600',
  }
  return map[status] || 'bg-slate-700 text-slate-300 border-slate-600'
}

// ── Detail Popup ──────────────────────────────────────────────────────────────
function PaymentDetailPanel({ payment, onClose, onStatusChange }: {
  payment: Payment
  onClose: () => void
  onStatusChange: (id: string, status: string) => void
}) {
  const [copied, setCopied] = useState(false)

  function copyId() {
    navigator.clipboard.writeText(payment.id).then(() => {
      setCopied(true)
      appToast.info("Payment ID copied.")
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const fields = [
    { icon: Mail,      label: "User Email",  value: payment.user_email || "Anonymous" },
    { icon: FileText,  label: "Material",    value: payment.material_title || "—" },
    { icon: IndianRupee, label: "Amount",    value: `₹${(payment.amount_paise / 100).toFixed(0)} ${payment.currency}` },
    { icon: AlertTriangle, label: "Status",  value: payment.status },
    { icon: Calendar,  label: "Date",        value: new Date(payment.created_at).toLocaleString('en-IN') },
    { icon: CreditCard, label: "Payment ID", value: payment.id },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-700 bg-slate-900">
          <div>
            <h2 className="text-lg font-bold text-white truncate max-w-sm">
              {payment.material_title || "Payment Details"}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className={`text-xs ${statusBadgeClass(payment.status)}`}>
                {payment.status}
              </Badge>
              <span className="text-xs text-green-400 font-semibold">
                ₹{(payment.amount_paise / 100).toFixed(0)}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Fields */}
        <div className="px-6 py-4 grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.label} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                <f.icon className="h-3 w-3" /> {f.label}
              </div>
              <p className="text-sm font-medium text-white truncate">{f.value}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="px-6 pb-5 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 border-slate-700 text-slate-300 hover:bg-slate-800"
            onClick={copyId}
          >
            {copied ? <CheckCircle className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
            Copy ID
          </Button>

          {payment.status !== 'completed' && payment.status !== 'paid' && (
            <Button
              size="sm"
              className="gap-1.5 bg-green-700 hover:bg-green-600 text-white"
              onClick={() => { onStatusChange(payment.id, 'completed'); onClose() }}
            >
              <CheckCircle className="h-3.5 w-3.5" /> Mark Completed
            </Button>
          )}

          {payment.status !== 'failed' && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-red-800 text-red-400 hover:bg-red-900/20"
              onClick={() => { onStatusChange(payment.id, 'failed'); onClose() }}
            >
              <XCircle className="h-3.5 w-3.5" /> Mark Failed
            </Button>
          )}

          {payment.status !== 'refunded' && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-yellow-700 text-yellow-300 hover:bg-yellow-900/20"
              onClick={() => {
                appToast.warn("Refund processing is handled directly in Razorpay dashboard.")
                onClose()
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refund
            </Button>
          )}

          <Button size="sm" variant="outline" className="gap-1.5 border-slate-700 text-slate-300 hover:bg-slate-800" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminPaymentsPage() {
  const router = useRouter()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/payments')
      .then((r) => {
        if (r.status === 401) { router.push('/admin'); return null }
        return r.json()
      })
      .then((data) => {
        if (data?.payments) setPayments(data.payments)
      })
      .finally(() => setLoading(false))
  }, [router])

  async function changeStatus(id: string, status: string) {
    setUpdating(id)
    try {
      const res = await fetch('/api/admin/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (res.ok) {
        setPayments((prev) => prev.map((p) => p.id === id ? { ...p, status } : p))
        appToast.success(`Payment marked as ${status}.`)
      } else {
        appToast.error("Failed to update payment status.")
      }
    } catch {
      appToast.error("Network error updating payment status.")
    } finally {
      setUpdating(null)
    }
  }

  const totalRevenue = payments
    .filter((p) => p.status === 'completed' || p.status === 'paid')
    .reduce((sum, p) => sum + p.amount_paise, 0)

  const statusCount = (s: string) => payments.filter((p) => p.status === s).length

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase()
    return (
      (p.user_email || '').toLowerCase().includes(q) ||
      (p.material_title || '').toLowerCase().includes(q) ||
      p.status.toLowerCase().includes(q)
    )
  })

  const topStats = [
    { label: 'Total Transactions', value: payments.length,                                              icon: CreditCard,  color: 'text-blue-400'   },
    { label: 'Revenue (INR)',       value: `₹${(totalRevenue / 100).toFixed(0)}`,                       icon: IndianRupee, color: 'text-green-400'  },
    { label: 'Completed',          value: statusCount('completed') + statusCount('paid'),               icon: CheckCircle, color: 'text-green-400'  },
    { label: 'Pending',            value: statusCount('created')   + statusCount('pending'),            icon: Clock,       color: 'text-yellow-400' },
    { label: 'Failed',             value: statusCount('failed'),                                        icon: XCircle,     color: 'text-red-400'    },
  ]

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
    </div>
  )

  return (
    <>
      {selectedPayment && (
        <PaymentDetailPanel
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onStatusChange={changeStatus}
        />
      )}

      <div className="px-4 py-6 lg:px-8 lg:py-8 space-y-8">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-purple-400" /> Payment Analytics
            </h1>
            <p className="text-slate-400 text-sm mt-1">All transactions and revenue overview</p>
          </div>
          <Input
            placeholder="Search by email, material, status…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 max-w-xs"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {topStats.map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
              <s.icon className={`h-5 w-5 mb-3 ${s.color}`} />
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-slate-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-700 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <h2 className="font-semibold text-sm">All Payments</h2>
            <Badge variant="outline" className="ml-auto border-slate-600 text-slate-400 text-xs">
              {filtered.length} records
            </Badge>
          </div>

          {filtered.length === 0 ? (
            <div className="px-5 py-10 text-center text-slate-500 text-sm">No payment records found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-xs text-slate-400">
                    <th className="text-left px-5 py-3">User</th>
                    <th className="text-left px-5 py-3">Material</th>
                    <th className="text-left px-5 py-3">Amount</th>
                    <th className="text-left px-5 py-3">Status</th>
                    <th className="text-left px-5 py-3">Date</th>
                    <th className="text-left px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                      <td className="px-5 py-3 text-slate-300 max-w-[150px] truncate">{p.user_email || '—'}</td>
                      <td className="px-5 py-3 text-slate-300 max-w-[180px] truncate">{p.material_title || '—'}</td>
                      <td className="px-5 py-3 text-green-300 font-mono font-semibold">
                        ₹{(p.amount_paise / 100).toFixed(0)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant="outline" className={`text-xs ${statusBadgeClass(p.status)}`}>{p.status}</Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-400 text-xs">
                        {new Date(p.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedPayment(p)}
                            className="flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:border-blue-500 hover:text-blue-300 transition-colors"
                          >
                            <Eye className="h-3 w-3" /> View
                          </button>

                          {(p.status === 'created' || p.status === 'pending') && (
                            <button
                              onClick={() => changeStatus(p.id, 'completed')}
                              disabled={updating === p.id}
                              className="flex items-center gap-1 rounded-lg border border-green-800 px-2 py-1 text-[11px] font-semibold text-green-300 hover:bg-green-900/30 transition-colors disabled:opacity-50"
                            >
                              {updating === p.id
                                ? <Loader2 className="h-3 w-3 animate-spin" />
                                : <CheckCircle className="h-3 w-3" />
                              }
                              Complete
                            </button>
                          )}

                          {p.status !== 'failed' && p.status !== 'completed' && p.status !== 'paid' && (
                            <button
                              onClick={() => changeStatus(p.id, 'failed')}
                              disabled={updating === p.id}
                              className="flex items-center gap-1 rounded-lg border border-red-900 px-2 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-900/20 transition-colors disabled:opacity-50"
                            >
                              <XCircle className="h-3 w-3" /> Fail
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
