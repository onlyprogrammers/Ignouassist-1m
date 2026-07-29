'use client'

import { useEffect, useState } from 'react'
import { useProgramme } from '@/hooks/use-programme'
import { Download, IndianRupee, Loader2, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { getMaterialPath } from '@/lib/seo'
import { materialThumbnailSrc } from '@/lib/thumbnail-url'

type Material = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  price_paise: number
  file_url: string
  preview_url?: string | null
  thumbnail_url?: string | null
  seller_name: string | null
}

interface Props {
  materialType: 'assignment' | 'note' | 'question_paper' | 'other'
  heading?: string
}

export function ProgrammeContent({ materialType, heading }: Props) {
  const { programme, ready } = useProgramme()
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!ready || !programme) return
    setLoading(true)
    fetch(`/api/materials?type=${materialType}&programme=${encodeURIComponent(programme)}`)
      .then((r) => r.json())
      .then((data) => setMaterials(data.materials ?? []))
      .catch(() => setMaterials([]))
      .finally(() => setLoading(false))
  }, [programme, materialType, ready])

  if (!ready || !programme) return null

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
        <BookOpen className="h-5 w-5 text-blue-600" />
        {heading ?? `${programme} ${materialType === 'assignment' ? 'Assignments' : materialType === 'note' ? 'Notes' : 'Materials'}`}
        <Badge className="ml-2 bg-blue-100 text-blue-700 border-blue-200 text-xs">{programme}</Badge>
      </h2>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-gray-500 py-6">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      )}

      {!loading && materials.length === 0 && (
        <p className="text-sm text-gray-500 py-4 border border-dashed border-gray-200 rounded-lg text-center">
          No {materialType === 'assignment' ? 'assignments' : 'notes'} found for <strong>{programme}</strong> yet.{' '}
          <Link href="/materials" className="text-blue-600 hover:underline">Upload one?</Link>
        </p>
      )}

      {!loading && materials.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {materials.map((m) => (
            <div key={m.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-2">
              <Link href={getMaterialPath(m)} className="block overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                <img
                  src={materialThumbnailSrc(m) || "/placeholder.svg"}
                  alt={`${m.title} thumbnail`}
                  className="h-28 w-full object-cover"
                />
              </Link>
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-gray-900 text-sm leading-snug line-clamp-2">{m.title}</p>
                {m.course_code && (
                  <Badge variant="outline" className="text-xs shrink-0">{m.course_code}</Badge>
                )}
              </div>
              {m.description && (
                <p className="text-xs text-gray-500 line-clamp-2">{m.description}</p>
              )}
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
                <span className="text-sm font-semibold text-green-700 flex items-center gap-0.5">
                  {m.price_paise === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    <>
                      <IndianRupee className="h-3 w-3" />
                      {(m.price_paise / 100).toFixed(0)}
                    </>
                  )}
                </span>
                <Button asChild size="sm" variant="outline" className="text-xs h-7">
                  <a href={`/api/materials/${m.id}/download`} target="_blank" rel="noopener noreferrer">
                    <Download className="h-3 w-3 mr-1" /> Download
                  </a>
                </Button>
              </div>
              {m.seller_name && (
                <p className="text-xs text-gray-400">by {m.seller_name}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
