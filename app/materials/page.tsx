import type { Metadata } from 'next'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { MaterialsClient } from './materials-client'
import AiImportedResources from '@/components/ai-imported-resources'

export const metadata: Metadata = {
  title: 'IGNOU Study Material Marketplace - Assignments, Notes & Papers',
  description:
    'Upload, sell, share and browse IGNOU assignments, notes, books, solved papers and study materials for different programmes and course codes.',
  keywords: [
    'IGNOU assignment upload',
    'IGNOU notes marketplace',
    'IGNOU books',
    'IGNOU solved assignments',
    'IGNOU study materials',
  ],
  alternates: { canonical: '/materials' },
  openGraph: {
    title: 'IGNOU Study Material Marketplace',
    description: 'Browse and upload IGNOU assignments, notes, books, solved papers and study materials.',
    type: 'website',
    url: '/materials',
  },
}

export default async function MaterialsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />
      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Simple Material Upload & Marketplace</h1>
          <p className="mt-2 max-w-3xl text-gray-600">
            Upload your PDF, or paste a link to auto-fetch data and submit material for admin approval.
          </p>
        </div>
      </section>
      <div className="container mx-auto px-4 py-8">
        <MaterialsClient />
      </div>

      {/* AI-imported free resources */}
      <div className="border-t border-slate-100 bg-gradient-to-br from-slate-50 to-blue-50">
        <AiImportedResources
          limit={12}
          title="Free AI-Sourced Resources"
          subtitle="PDFs found and verified by our AI from eGyankosh, webservices.ignou.ac.in and other official portals."
        />
      </div>
    </main>
  )
}
