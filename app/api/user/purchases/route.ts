import { NextRequest, NextResponse } from "next/server"
import { getCurrentSession } from "@/lib/auth-server"
import { queryOptional } from "@/lib/db"
import { thumbnailProxyUrl } from "@/lib/s3-storage"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session?.userId || session.userId === "demo-admin") {
    return NextResponse.json({ purchases: [] })
  }

  const result = await queryOptional<{
    id: string
    material_id: string | null
    amount_paise: number
    created_at: string
    status: string
    title: string | null
    file_url: string | null
    preview_url: string | null
    thumbnail_url: string | null
  }>(
    `select p.id, m.id as material_id, p.amount_paise, p.created_at, p.status, m.title, m.file_url,
            m.preview_url, coalesce(m.thumbnail_url, m.preview_url) as thumbnail_url
     from payments p
     left join marketplace_materials m on m.id = p.material_id
     where p.user_id = $1 and p.status = 'paid'
     order by p.created_at desc
     limit 100`,
    [session.userId]
  )

  return NextResponse.json({
    purchases: (result?.rows || []).map((purchase: { thumbnail_url: string | null; preview_url: string | null }) => ({
      ...purchase,
      thumbnail_url: thumbnailProxyUrl(purchase.thumbnail_url || purchase.preview_url),
    })),
  })
}
