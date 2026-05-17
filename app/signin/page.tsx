'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { GraduationCap, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GoogleAuthButton } from '@/components/google-auth-button'

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-gray-600">Loading sign in...</div>}>
      <SignInContent />
    </Suspense>
  )
}

function SignInContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [message, setMessage] = useState('')
  const [verificationEmail, setVerificationEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let active = true
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return
        if (data.user) {
          router.replace('/')
          return
        }
        setCheckingSession(false)
      })
      .catch(() => {
        if (active) setCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [router])

  useEffect(() => {
    const error = searchParams.get('error')
    if (error === 'google_not_configured') {
      setMessage('Google login is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env, then restart the dev server.')
    }
    if (error === 'google_failed') setMessage('Google login could not be completed.')
    if (error === 'google_email_unverified') setMessage('Google did not confirm this email address.')
  }, [searchParams])

  async function submit(formData: FormData) {
    setLoading(true)
    setMessage('')

    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        login: formData.get('login'),
        password: formData.get('password'),
      }),
    })
    const data = await response.json()
    setLoading(false)

    if (!response.ok) {
      setMessage(data.error || 'Sign in failed')
      setVerificationEmail(data.verificationRequired ? data.email || String(formData.get('login') || '') : '')
      return
    }

    router.push(data.user?.role === 'admin' ? '/admin' : '/')
  }

  async function resendVerification() {
    setResending(true)
    const response = await fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: verificationEmail }),
    })
    const data = await response.json()
    setResending(false)
    setMessage(data.devVerificationUrl || data.message || data.error || 'Verification email sent.')
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4 text-gray-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Checking your account...
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mb-4 flex items-center justify-center space-x-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">Ignou Study Guide</span>
          </div>
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to access saved papers, uploads, and purchases</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="login">Email or Enrollment Number</Label>
              <Input id="login" name="login" type="text" placeholder="your.email@example.com or enrollment number" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="Enter your password" required />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" />
                <Label htmlFor="remember" className="text-sm">
                  Remember me
                </Label>
              </div>
              <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign In
            </Button>

            <GoogleAuthButton />

            {message && <p className="break-words text-sm text-red-600">{message}</p>}
            {verificationEmail && (
              <Button type="button" variant="ghost" disabled={resending} onClick={resendVerification} className="w-full">
                {resending ? 'Sending...' : 'Resend verification'}
              </Button>
            )}
          </form>

          <div className="mt-4 text-center text-sm">
            {"Don't have an account? "}
            <Link href="/signup" className="text-blue-600 hover:underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
