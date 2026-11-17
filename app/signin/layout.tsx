import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In to IGNOU Study Guide',
  description: 'Sign in to access saved IGNOU papers, uploaded materials, and purchases.',
  alternates: { canonical: '/signin' },
}

export default function SignInLayout({ children }: { children: React.ReactNode }) {
  return children
}
