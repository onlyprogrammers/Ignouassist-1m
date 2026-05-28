import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'IGNOU Grade Card Calculator & Status Guide',
  description:
    'Check and understand IGNOU grade card details, marks, status and downloadable grade card help for IGNOU students.',
  keywords: ['IGNOU grade card', 'IGNOU grade card status', 'IGNOU marks', 'IGNOU result'],
  alternates: { canonical: '/gradecard' },
}

export default function GradecardLayout({ children }: { children: ReactNode }) {
  return children
}

