'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Users, Loader2, GraduationCap, Shield, X, Mail, Phone,
  Hash, BookOpen, Calendar, UserCog, Ban, RefreshCw, Eye,
  Copy, CheckCircle, Trash2,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { appToast } from '@/components/app-toast'

type User = {
  id: string
  first_name: string
  last_name: string | null
  email: string
  phone: string | null
  enrollment_number: string | null
  programme: string | null
  role: string
  created_at: string
  account_status?: string
}

// ── Detail Popup ──────────────────────────────────────────────────────────────
function UserDetailPanel({ user, onClose, onRoleChange }: {
  user: User
  onClose: () => void
  onRoleChange: (id: string, role: string) => void
}) {
  const [copied, setCopied] = useState(false)

  function copyEmail() {
    navigator.clipboard.writeText(user.email).then(() => {
      setCopied(true)
      appToast.success("Email copied to clipboard.")
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const fields = [
    { icon: Mail,     label: "Email",       value: user.email },
    { icon: Phone,    label: "Phone",       value: user.phone || "Not set" },
    { icon: Hash,     label: "Enrollment",  value: user.enrollment_number || "Not set" },
    { icon: BookOpen, label: "Programme",   value: user.programme || "Not set" },
    { icon: Calendar, label: "Joined",      value: new Date(user.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) },
    { icon: Shield,   label: "Role",        value: user.role },
    { icon: UserCog,  label: "Status",      value: user.account_status || "active" },
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-700 bg-slate-900">
          <div>
            <h2 className="text-lg font-bold text-white">
              {user.first_name} {user.last_name || ""}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className={
                user.role === 'admin'
                  ? 'border-purple-700 text-purple-300 text-xs'
                  : 'border-slate-600 text-slate-400 text-xs'
              }>{user.role}</Badge>
              <span className="text-xs text-slate-500">ID: {user.id.slice(0, 8)}…</span>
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
            onClick={copyEmail}
          >
            {copied ? <CheckCircle className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
            Copy Email
          </Button>

          {user.role !== 'admin' && (
            <Button
              size="sm"
              className="gap-1.5 bg-purple-700 hover:bg-purple-600 text-white"
              onClick={() => { onRoleChange(user.id, 'admin'); onClose() }}
            >
              <Shield className="h-3.5 w-3.5" /> Make Admin
            </Button>
          )}
          {user.role === 'admin' && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-yellow-700 text-yellow-300 hover:bg-yellow-900/20"
              onClick={() => { onRoleChange(user.id, 'student'); onClose() }}
            >
              <UserCog className="h-3.5 w-3.5" /> Demote to Student
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 border-red-800 text-red-400 hover:bg-red-900/20"
            onClick={() => {
              appToast.warn("User suspension is not yet implemented in the API.")
              onClose()
            }}
          >
            <Ban className="h-3.5 w-3.5" /> Suspend
          </Button>

          <Button size="sm" variant="outline" className="gap-1.5 border-slate-700 text-slate-300 hover:bg-slate-800" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminUsersPage() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/users')
      .then((r) => {
        if (r.status === 401) { router.push('/admin'); return null }
        return r.json()
      })
      .then((data) => {
        if (data?.users) setUsers(data.users)
      })
      .finally(() => setLoading(false))
  }, [router])

  async function changeRole(id: string, role: string) {
    setUpdating(id)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role }),
      })
      if (res.ok) {
        setUsers((prev) => prev.map((u) => u.id === id ? { ...u, role } : u))
        appToast.success(`User role updated to ${role}.`)
      } else {
        appToast.error("Failed to update role. The API may not support this yet.")
      }
    } catch {
      appToast.error("Network error updating role.")
    } finally {
      setUpdating(null)
    }
  }

  const filtered = users.filter((u) => {
    const q = search.toLowerCase()
    return (
      u.email.toLowerCase().includes(q) ||
      u.first_name.toLowerCase().includes(q) ||
      (u.last_name?.toLowerCase().includes(q) ?? false) ||
      (u.enrollment_number?.toLowerCase().includes(q) ?? false)
    )
  })

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
    </div>
  )

  return (
    <>
      {selectedUser && (
        <UserDetailPanel
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onRoleChange={changeRole}
        />
      )}

      <div className="px-4 py-6 lg:px-8 lg:py-8 space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-blue-400" /> Users
            </h1>
            <p className="text-slate-400 text-sm mt-1">{users.length} registered students</p>
          </div>
          <Input
            placeholder="Search by name, email, enrollment…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 max-w-xs"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <Users className="h-5 w-5 mb-3 text-blue-400" />
            <p className="text-2xl font-bold">{users.length}</p>
            <p className="text-xs text-slate-400 mt-1">Total Users</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <GraduationCap className="h-5 w-5 mb-3 text-green-400" />
            <p className="text-2xl font-bold">{users.filter((u) => u.role === 'student').length}</p>
            <p className="text-xs text-slate-400 mt-1">Students</p>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <Shield className="h-5 w-5 mb-3 text-purple-400" />
            <p className="text-2xl font-bold">{users.filter((u) => u.role === 'admin').length}</p>
            <p className="text-xs text-slate-400 mt-1">Admins</p>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-700 flex items-center gap-2">
            <h2 className="font-semibold text-sm">All Users</h2>
            <Badge variant="outline" className="ml-auto border-slate-600 text-slate-400 text-xs">{filtered.length}</Badge>
          </div>

          {filtered.length === 0 ? (
            <div className="px-5 py-10 text-center text-slate-500 text-sm">
              {search ? 'No users match your search.' : 'No users registered yet.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-xs text-slate-400">
                    <th className="text-left px-5 py-3">Name</th>
                    <th className="text-left px-5 py-3">Email</th>
                    <th className="text-left px-5 py-3">Enrollment</th>
                    <th className="text-left px-5 py-3">Programme</th>
                    <th className="text-left px-5 py-3">Role</th>
                    <th className="text-left px-5 py-3">Joined</th>
                    <th className="text-left px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                      <td className="px-5 py-3 font-medium">{u.first_name} {u.last_name || ''}</td>
                      <td className="px-5 py-3 text-slate-300 max-w-[200px] truncate">{u.email}</td>
                      <td className="px-5 py-3 text-slate-400 font-mono text-xs">{u.enrollment_number || '—'}</td>
                      <td className="px-5 py-3 text-slate-400 uppercase text-xs">{u.programme || '—'}</td>
                      <td className="px-5 py-3">
                        <Badge
                          variant="outline"
                          className={u.role === 'admin'
                            ? 'border-purple-700 text-purple-300 text-xs'
                            : 'border-slate-600 text-slate-400 text-xs'
                          }
                        >
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-xs">
                        {new Date(u.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          {/* View details */}
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:border-blue-500 hover:text-blue-300 transition-colors"
                            title="View full details"
                          >
                            <Eye className="h-3 w-3" /> View
                          </button>

                          {/* Promote / demote */}
                          {u.role !== 'admin' ? (
                            <button
                              onClick={() => changeRole(u.id, 'admin')}
                              disabled={updating === u.id}
                              className="flex items-center gap-1 rounded-lg border border-purple-800 px-2 py-1 text-[11px] font-semibold text-purple-300 hover:bg-purple-900/30 transition-colors disabled:opacity-50"
                              title="Make admin"
                            >
                              {updating === u.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Shield className="h-3 w-3" />}
                              Admin
                            </button>
                          ) : (
                            <button
                              onClick={() => changeRole(u.id, 'student')}
                              disabled={updating === u.id}
                              className="flex items-center gap-1 rounded-lg border border-yellow-800 px-2 py-1 text-[11px] font-semibold text-yellow-300 hover:bg-yellow-900/30 transition-colors disabled:opacity-50"
                              title="Demote to student"
                            >
                              <RefreshCw className="h-3 w-3" /> Demote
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
