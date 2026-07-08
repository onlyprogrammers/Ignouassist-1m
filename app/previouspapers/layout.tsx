import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { previousPapersPath } from '@/lib/previous-paper-routes'

export const metadata: Metadata = {
  title: 'IGNOU Previous Year Question Papers - TEE Papers PDF',
  description:
    'Search and download IGNOU previous year question papers by programme and course code. Find term-end exam papers and past papers for exam preparation.',
  keywords: [
    'IGNOU previous year question papers',
    'IGNOU question paper PDF',
    'IGNOU TEE papers',
    'IGNOU term end exam papers',
    'IGNOU past papers',
  ],
  alternates: { canonical: previousPapersPath },
  openGraph: {
    title: 'IGNOU Previous Year Question Papers',
    description: 'Search IGNOU previous year question papers by programme and course code.',
    type: 'website',
    url: previousPapersPath,
  },
}

export default function PreviousPapersLayout({ children }: { children: ReactNode }) {
  return children
}
