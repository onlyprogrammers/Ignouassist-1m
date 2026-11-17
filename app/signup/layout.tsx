import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Create an IGNOU Study Guide Account',
  description: 'Create an account to save searches, upload IGNOU materials, and access purchases.',
  alternates: { canonical: '/signup' },
}

export default function SignUpLayout({ children }: { children: React.ReactNode }) {
  return children
}
