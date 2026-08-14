import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ShieldCheck, Upload } from 'lucide-react'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { MaterialsClient } from '@/app/materials/materials-client'

export const metadata: Metadata = {
  title: 'Upload IGNOU Material',
  description: 'Upload IGNOU assignments, notes, books, and study material for review.',
  robots: { index: false, follow: true },
}

export default function UploadMaterialPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <SlidingNavbar />
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:py-5">
          <Link href="/materials" className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900">
            <ArrowLeft className="h-3.5 w-3.5" />
            Materials
          </Link>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 ring-1 ring-blue-100">
                <Upload className="h-3.5 w-3.5" />
                Student upload
              </div>
              <h1 className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl">Submit study material</h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                Add a PDF or public link. Your upload stays pending until it is reviewed.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Sign-in required
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-4 sm:py-6">
        <MaterialsClient />
      </div>
    </main>
  )
}
