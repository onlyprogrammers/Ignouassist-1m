import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Career Guidance for IGNOU Students',
  description:
    'Explore career guidance, skill development, resume preparation and job resources for IGNOU students.',
  keywords: ['IGNOU career guidance', 'IGNOU jobs', 'IGNOU resume help', 'IGNOU skill development'],
  alternates: { canonical: '/career-guidance' },
}

export default function CareerGuidanceLayout({ children }: { children: ReactNode }) {
  return children
}

