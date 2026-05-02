'use client'

import { useEffect, useState } from 'react'
import { BarChart3, CreditCard, Database, FileText, ShieldCheck, Users } from 'lucide-react'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Summary = {
  users_count: string
  materials_count: string
  pending_materials_count: string
  payments_count: string
  cache_count: string
}

export default function AdminPage() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [message, setMessage] = useState('')
  const [login, setLogin] = useState({
    email: 'admin@ignoustudyguide.com',
    password: 'admin123',
  })

  async function loadSummary() {
    const response = await fetch('/api/admin/summary')
    const data = await response.json()
    if (response.ok) {
      setSummary(data.summary)
      setMessage('')
    } else {
      setMessage(data.error || 'Admin login required')
    }
  }

  async function signin() {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: login.email, password: login.password }),
    })
    const data = await response.json()
    setMessage(response.ok ? 'Signed in as demo admin.' : data.error)
    if (response.ok) loadSummary()
  }

  useEffect(() => {
    loadSummary()
  }, [])

  const cards = [
    { label: 'Users', value: summary?.users_count || '0', icon: Users },
    { label: 'Materials', value: summary?.materials_count || '0', icon: FileText },
    { label: 'Pending review', value: summary?.pending_materials_count || '0', icon: ShieldCheck },
    { label: 'Payments', value: summary?.payments_count || '0', icon: CreditCard },
    { label: 'Scrape cache', value: summary?.cache_count || '0', icon: Database },
  ]

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <SlidingNavbar />
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center gap-3">
          <BarChart3 className="h-7 w-7 text-blue-300" />
          <div>
            <h1 className="text-3xl font-bold">Admin panel</h1>
            <p className="text-sm text-slate-400">Demo credentials are prefilled for local review.</p>
          </div>
        </div>

        {!summary && (
          <div className="mb-6 rounded-lg border border-slate-700 bg-slate-900 p-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div className="space-y-2">
                <Label htmlFor="adminEmail">Email</Label>
                <Input
                  id="adminEmail"
                  value={login.email}
                  onChange={(event) => setLogin((current) => ({ ...current, email: event.target.value }))}
                  className="bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminPassword">Password</Label>
                <Input
                  id="adminPassword"
                  value={login.password}
                  onChange={(event) => setLogin((current) => ({ ...current, password: event.target.value }))}
                  type="password"
                  className="bg-slate-950 text-white"
                />
              </div>
              <Button onClick={signin}>Open admin</Button>
            </div>
            {message && <p className="mt-3 text-sm text-slate-300">{message}</p>}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card) => (
            <div key={card.label} className="rounded-lg border border-slate-700 bg-slate-900 p-4">
              <card.icon className="mb-4 h-6 w-6 text-blue-300" />
              <p className="text-3xl font-bold">{card.value}</p>
              <p className="text-sm text-slate-400">{card.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-lg border border-slate-700 bg-slate-900 p-5">
          <h2 className="mb-2 text-xl font-semibold">Operations</h2>
          <p className="text-sm text-slate-400">
            Review uploaded materials in the database, approve trusted resources, monitor payments, and inspect scrape cache freshness.
          </p>
        </div>
      </section>
    </main>
  )
}
