'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { GraduationCap, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GoogleAuthButton } from '@/components/google-auth-button'
import { useAuth } from '@/components/auth-provider'
import { toast } from '@/hooks/use-toast'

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
  const { user, loading: authLoading, refresh } = useAuth()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const returnTo = getSafeReturnTo(searchParams.get('returnTo'))

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(user.role === 'admin' ? '/admin' : returnTo)
    }
  }, [authLoading, returnTo, user, router])

  useEffect(() => {
    const error = searchParams.get('error')
    if (error === 'google_not_configured') {
      setMessage('Google login is not configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env, then restart the dev server.')
      toast({ title: 'Google login unavailable', description: 'Google sign in is not configured yet.', variant: 'destructive' })
    }
    if (error === 'google_failed') {
      setMessage('Google login could not be completed.')
      toast({ title: 'Google login failed', description: 'Please try again or sign in with email.', variant: 'destructive' })
    }
    if (error === 'google_email_unverified') {
      setMessage('Google did not confirm this email address.')
      toast({ title: 'Email not verified', description: 'Google did not confirm this email address.', variant: 'destructive' })
    }
  }, [searchParams])

  async function submit(formData: FormData) {
    setLoading(true)
    setMessage('')

    const signinUrl = new URL('/api/auth/signin', window.location.origin).href
    const response = await fetch(signinUrl, {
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
      const error = data.error || 'Sign in failed'
      setMessage(error)
      toast({ title: 'Sign in error', description: error, variant: 'destructive' })
      return
    }

    await fetch('/api/auth/refresh', { method: 'POST' })
    await refresh()
    router.push(data.user?.role === 'admin' ? '/admin' : returnTo)
    router.refresh()
  }

  if (authLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4 text-gray-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Signing you in...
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
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Welcome Back</h1>
          <CardDescription>Sign in to access saved papers, uploads, and purchases</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={submit} method="post" className="space-y-4">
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

function getSafeReturnTo(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/'
  }

  return value
}
