import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact IGNOU Study Guide',
  description: 'Contact IGNOU Study Guide for help with assignments, study materials, payments, and your account.',
  alternates: { canonical: '/contact' },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children
}
