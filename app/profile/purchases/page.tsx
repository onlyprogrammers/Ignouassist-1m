"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

type Purchase = {
  id: string
  amount_paise: number
  created_at: string
  title: string | null
  file_url: string | null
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
          <div key={item.id} className="rounded-lg border p-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium text-sm">{item.title || "Material"}</p>
              <p className="text-xs text-gray-500">
                Rs {item.amount_paise / 100} · {new Date(item.created_at).toLocaleDateString("en-IN")}
              </p>
            </div>
            {item.file_url && (
              <Button asChild size="sm">
                <a href={item.file_url} target="_blank" rel="noopener noreferrer">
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
