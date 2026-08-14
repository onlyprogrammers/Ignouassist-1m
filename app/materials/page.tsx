import type { Metadata } from 'next'
import Link from 'next/link'
import { Upload } from 'lucide-react'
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
      <section className="border-b bg-white">
        <div className="container mx-auto flex flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-black text-gray-900 sm:text-2xl">Material marketplace</h1>
            <p className="mt-1 max-w-3xl text-sm text-gray-600">
              Browse, upload, and manage IGNOU PDFs in one place.
            </p>
          </div>
          <Link
            href="/upload-material"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            <Upload className="h-4 w-4" />
            Upload material
          </Link>
        </div>
      </section>
      <div className="container mx-auto px-4 py-5">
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
