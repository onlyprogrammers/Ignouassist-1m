'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import ProductCard from '@/components/product-card'

interface SuggestedMaterial {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  file_url: string
  preview_url?: string | null
  thumbnail_url?: string | null
  rating?: number
  review_count?: number
  download_count?: number
}

export default function SuggestedMaterials() {
  const [materials, setMaterials] = useState<SuggestedMaterial[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await fetch('/api/materials?status=approved&sort=popular&limit=4&light=true')
        const data = await res.json()
        setMaterials(data.materials || [])
      } catch (error) {
        console.error('Failed to load suggested materials', error)
        setMaterials([])
      } finally {
        setLoading(false)
      }
    }

    void fetchSuggestions()
  }, [])

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Suggested materials</h2>
          <p className="text-xs text-slate-500">More materials from the marketplace for quicker study choices.</p>
        </div>
        {loading && (
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {materials.map((material) => (
          <ProductCard
            key={material.id}
            id={material.id}
            code={material.course_code || material.id}
            title={material.title}
            program={material.programme || 'IGNOU'}
            semester={material.semester || 'Unknown'}
            price={material.price_paise / 100}
            originalPrice={undefined}
            type={material.price_paise === 0 ? 'free' : 'premium'}
            rating={material.rating ?? 0}
            reviews={material.review_count ?? 0}
            downloads={material.download_count ?? 0}
            description={material.description || 'Quick review material for exam preparation.'}
            image={material.thumbnail_url || material.preview_url || '/placeholder.svg'}
            category={
              material.material_type === 'notes'
                ? 'note'
                : material.material_type === 'assignment' || material.material_type === 'paper'
                  ? material.material_type
                  : 'assignment'
            }
            fileUrl={material.file_url}
          />
        ))}
        {!loading && materials.length === 0 && (
          <p className="col-span-full text-sm text-slate-500">No suggested materials available right now.</p>
        )}
      </div>
    </div>
  )
}
