import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Career Guidance for IGNOU Students',
  description:
    'Professional career guidance for IGNOU students with career path planning, resume support, skill development, job links, internships, SWAYAM courses and interview preparation.',
  keywords: [
    'IGNOU career guidance',
    'IGNOU jobs',
    'IGNOU resume help',
    'IGNOU skill development',
    'jobs after IGNOU degree',
    'IGNOU internship',
    'IGNOU career options',
    'IGNOU students job portal',
  ],
  alternates: { canonical: '/career-guidance' },
}

export default function CareerGuidanceLayout({ children }: { children: ReactNode }) {
  return children
}
