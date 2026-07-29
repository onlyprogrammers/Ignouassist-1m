"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

type Purchase = {
  id: string
  material_id: string | null
  amount_paise: number
  created_at: string
  title: string | null
  file_url: string | null
  preview_url?: string | null
  thumbnail_url?: string | null
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([])

  useEffect(() => {
    fetch("/api/user/purchases")
      .then((res) => res.json())
      .then((data) => setPurchases(data.purchases || []))
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Purchased Materials</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {purchases.length === 0 && <p className="text-sm text-gray-500">No purchases yet.</p>}
        {purchases.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={materialThumbnailSrc({ id: item.material_id || item.id, thumbnail_url: item.thumbnail_url, preview_url: item.preview_url, file_url: item.file_url }) || "/placeholder.svg"}
                alt={`${item.title || "Material"} thumbnail`}
                className="h-12 w-12 rounded-md border object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.title || "Material"}</p>
                <p className="text-xs text-gray-500">
                  Rs {item.amount_paise / 100} - {new Date(item.created_at).toLocaleDateString("en-IN")}
                </p>
              </div>
            </div>
            {item.file_url && (
              <Button asChild size="sm">
                <a href={`/api/materials/${item.material_id || item.id}/download`} target="_blank" rel="noopener noreferrer">
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
