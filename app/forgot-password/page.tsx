'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { Loader2, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ForgotPasswordPage() {
  const [login, setLogin] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login }),
    })
    const data = await response.json()
    setLoading(false)
    setMessage(data.devResetUrl || data.message || data.error || 'Reset instructions sent.')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <KeyRound className="mx-auto mb-2 h-10 w-10 text-blue-600" />
          <CardTitle>Reset Password</CardTitle>
          <CardDescription>Enter your email or mobile number to receive a secure reset link.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login">Email or Mobile</Label>
              <Input id="login" value={login} onChange={(event) => setLogin(event.target.value)} required />
            </div>
            <Button disabled={loading} className="w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Send Reset Link
            </Button>
            {message && <p className="break-words text-sm text-gray-600">{message}</p>}
          </form>
          <p className="mt-4 text-center text-sm">
            <Link href="/signin" className="text-blue-600 hover:underline">
              Back to sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
