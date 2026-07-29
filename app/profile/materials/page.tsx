"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

type Material = {
  id: string
  title: string
  status: string
  material_type: string
  price_paise: number
  file_url?: string | null
  preview_url?: string | null
  thumbnail_url?: string | null
}

export default function ProfileMaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([])

  useEffect(() => {
    fetch("/api/materials?mine=true&status=all")
      .then((res) => res.json())
      .then((data) => setMaterials(data.materials || []))
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Uploads</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {materials.length === 0 && <p className="text-sm text-gray-500">No uploads yet.</p>}
        {materials.map((m) => (
          <div key={m.id} className="rounded-lg border p-3">
            <div className="flex gap-3">
              <img
                src={materialThumbnailSrc(m) || "/placeholder.svg"}
                alt={`${m.title} thumbnail`}
                className="h-14 w-14 rounded-md border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium">{m.title}</p>
                  <Badge variant="outline" className="capitalize">{m.status}</Badge>
                </div>
                <p className="text-xs text-gray-500">
                  {m.material_type} - {m.price_paise > 0 ? `Rs ${m.price_paise / 100}` : "Free"}
                </p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
