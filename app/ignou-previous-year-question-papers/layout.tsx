import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { previousPapersPath } from '@/lib/previous-paper-routes'

export const metadata: Metadata = {
  title: 'IGNOU Previous Year Question Papers PDF - TEE Papers',
  description:
    'Download IGNOU previous year question papers PDF by programme, course code, year and session. Search IGNOU TEE question papers for June and December exams.',
  keywords: [
    'IGNOU previous year question papers',
    'IGNOU question paper PDF',
    'IGNOU previous paper download',
    'IGNOU TEE question paper',
    'IGNOU term end exam papers',
    'IGNOU solved question papers',
  ],
  alternates: { canonical: previousPapersPath },
  openGraph: {
    title: 'IGNOU Previous Year Question Papers PDF',
    description:
      'Search and download IGNOU previous year question papers by programme, course code, year and session.',
    type: 'website',
    url: previousPapersPath,
  },
}

export default function IgnouPreviousYearQuestionPapersLayout({ children }: { children: ReactNode }) {
  return children
}
