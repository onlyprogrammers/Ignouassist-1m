'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertCircle, Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

type EmailVerificationCardProps = {
  email: string
  verified: boolean
}

export function EmailVerificationCard({ email, verified }: EmailVerificationCardProps) {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  if (verified) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg text-green-800">
            <MailCheck className="h-5 w-5" />
            Email verified
          </CardTitle>
          <CardDescription className="text-green-700">{email}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  async function resendVerification() {
    setSending(true)
    setMessage('')
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      setMessage(data.message || data.error || 'Verification email sent.')
    } catch {
      setMessage('Could not send verification email. Try again later.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg text-amber-900">
          <AlertCircle className="h-5 w-5" />
          Verify your email
        </CardTitle>
        <CardDescription className="text-amber-800">
          We sent a verification link to <strong>{email}</strong>. You can use the site now, but please verify to secure your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button asChild variant="outline" className="border-amber-300 bg-white">
          <Link href="/verify-email">Enter verification code</Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={sending}
          onClick={resendVerification}
          className="text-amber-900 hover:bg-amber-100"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Resend verification email'}
        </Button>
        {message && <p className="text-sm text-amber-900 sm:ml-2">{message}</p>}
      </CardContent>
    </Card>
  )
}
