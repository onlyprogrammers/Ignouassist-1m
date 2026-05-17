'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-600">Loading verification...</div>}>
      <VerifyEmailContent />
    </Suspense>
  )
}

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''
  const [email, setEmail] = useState(searchParams.get('email') || '')
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(Boolean(token))
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (!token) return

    fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(async ({ ok, data }) => {
        if (ok) {
          await fetch('/api/auth/refresh', { method: 'POST' })
          router.replace('/profile')
          return
        }
        setMessage(data.error || 'Verification failed')
      })
      .finally(() => setLoading(false))
  }, [router, token])

  async function verifyOtp() {
    setLoading(true)
    const response = await fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    })
    const data = await response.json()
    setLoading(false)

    if (!response.ok) {
      setMessage(data.error || 'Verification failed')
      return
    }
    await fetch('/api/auth/refresh', { method: 'POST' })
    router.push('/profile')
  }

  async function resend() {
    setResending(true)
    const response = await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    const data = await response.json()
    setResending(false)
    setMessage(data.devVerificationUrl || data.message || data.error || 'Verification sent.')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <MailCheck className="mx-auto mb-2 h-10 w-10 text-blue-600" />
          <CardTitle>Verify Email</CardTitle>
          <CardDescription>Enter the OTP sent to your email, or open the verification link.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading && token ? (
            <div className="flex items-center justify-center py-8 text-sm text-gray-600">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying your account...
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="your.email@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="otp">OTP</Label>
                <Input id="otp" value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="6-digit code" inputMode="numeric" maxLength={6} />
              </div>
              <Button onClick={verifyOtp} disabled={loading || !email || !otp} className="w-full">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify Account
              </Button>
              <Button variant="ghost" onClick={resend} disabled={resending || !email} className="w-full">
                {resending ? 'Sending...' : 'Resend code'}
              </Button>
            </>
          )}

          {message && <p className="break-words text-sm text-gray-600">{message}</p>}
          <p className="text-center text-sm">
            <Link href="/signin" className="text-blue-600 hover:underline">
              Back to sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
