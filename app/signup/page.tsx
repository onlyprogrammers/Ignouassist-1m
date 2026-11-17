'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { GraduationCap, Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GoogleAuthButton } from '@/components/google-auth-button'
import { useAuth } from '@/components/auth-provider'
import { toast } from '@/hooks/use-toast'

type ProgrammeOption = {
  title: string
  link?: string
}

export default function SignUpPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [programme, setProgramme] = useState('')
  const [programmeSearch, setProgrammeSearch] = useState('')
  const [programmes, setProgrammes] = useState<ProgrammeOption[]>([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/')
    }
  }, [authLoading, user, router])

  useEffect(() => {
    fetch('/programmes.json')
      .then((res) => res.json())
      .then((data) => setProgrammes(data.papers || []))
      .catch(() => setProgrammes([]))
  }, [])

  async function submit(formData: FormData) {
    const password = String(formData.get('password') || '')
    const confirmPassword = String(formData.get('confirmPassword') || '')

    if (password !== confirmPassword) {
      setMessage('Passwords do not match')
      toast({ title: 'Password mismatch', description: 'Please enter the same password in both fields.', variant: 'destructive' })
      return
    }

    if (!programme) {
      setMessage('Please select your programme from the list')
      toast({ title: 'Programme required', description: 'Search and select your IGNOU programme before creating the account.', variant: 'destructive' })
      return
    }

    setLoading(true)
    setMessage('')

    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        enrollmentNumber: formData.get('enrollmentNumber'),
        programme,
        password,
      }),
    })
    const data = await response.json()
    setLoading(false)

    if (!response.ok) {
      const error = data.error || 'Signup failed'
      setMessage(error)
      toast({ title: 'Signup error', description: error, variant: 'destructive' })
      return
    }

    const target = `/verify-email?email=${encodeURIComponent(String(formData.get('email') || ''))}`
    if (data.devVerificationUrl) {
      setMessage(`Account created. Development verification link: ${data.devVerificationUrl}`)
      toast({ title: 'Account created', description: 'Please verify your email to continue.' })
      return
    }
    router.push(target)
  }

  const filteredProgrammes = programmes
    .filter((item) => item.title.toLowerCase().includes(programmeSearch.toLowerCase()))
    .slice(0, 12)

  if (authLoading || user) {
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
          <h1 className="text-2xl font-semibold leading-none tracking-tight">Create Your Account</h1>
          <CardDescription>Save searches, upload materials, and access purchases</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={submit} method="post" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" name="firstName" placeholder="Enter first name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" name="lastName" placeholder="Enter last name" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="your.email@example.com" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" name="phone" type="tel" placeholder="+91 9876543210" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="enrollmentNumber">IGNOU Enrollment Number</Label>
              <Input id="enrollmentNumber" name="enrollmentNumber" placeholder="Enter your enrollment number" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="programmeSearch">Program</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="programmeSearch"
                  value={programmeSearch}
                  onChange={(event) => {
                    setProgrammeSearch(event.target.value)
                    setProgramme('')
                  }}
                  placeholder="Search programme from IGNOU list"
                  className="pl-9"
                />
              </div>
              {(programmeSearch || !programme) && (
                <div className="max-h-44 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-sm">
                  {(programmeSearch ? filteredProgrammes : programmes.slice(0, 8)).map((item) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setProgramme(item.title)
                        setProgrammeSearch(item.title)
                      }}
                      className={`block w-full truncate px-3 py-2 text-left text-sm hover:bg-blue-50 ${programme === item.title ? 'bg-blue-50 font-semibold text-blue-700' : 'text-gray-700'}`}
                    >
                      {item.title}
                    </button>
                  ))}
                  {programmeSearch && filteredProgrammes.length === 0 && (
                    <p className="px-3 py-3 text-sm text-gray-500">No programme found</p>
                  )}
                </div>
              )}
              {programme && <p className="text-xs font-medium text-blue-700">Selected: {programme}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" placeholder="Create a strong password" required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Confirm your password" required />
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox id="terms" required />
              <Label htmlFor="terms" className="text-sm">
                I agree to the Terms of Service and Privacy Policy
              </Label>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </Button>

            <GoogleAuthButton />

            {message && <p className="break-words text-sm text-red-600">{message}</p>}
          </form>

          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/signin" className="text-blue-600 hover:underline">
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
