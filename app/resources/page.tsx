import type { Metadata } from 'next'
import { SlidingNavbar } from '@/components/sliding-navbar'
import Footer from '@/components/ui/footer'
import ResourcesClient from './resources-client'

export const metadata: Metadata = {
  title: 'Browse Resources – IGNOU Assignments, Notes & Study Materials',
  description:
    'Browse IGNOU study resources by programme, semester and type. Filter assignments, notes, books and papers — all in one place.',
  keywords: [
    'IGNOU resources',
    'IGNOU assignments semester wise',
    'IGNOU notes by semester',
    'IGNOU study materials filter',
    'IGNOU BCA notes',
    'IGNOU BA assignments',
  ],
  alternates: { canonical: '/resources' },
  openGraph: {
    title: 'Browse IGNOU Resources',
    description: 'Filter IGNOU assignments, notes, books and papers by programme and semester.',
    type: 'website',
    url: '/resources',
  },
}

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />
      <ResourcesClient />
      <Footer />
    </div>
  )
}
