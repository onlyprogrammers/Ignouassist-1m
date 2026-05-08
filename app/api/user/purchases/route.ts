import { NextRequest, NextResponse } from "next/server"
import { readSessionToken, SESSION_COOKIE } from "@/lib/auth"
import { queryOptional } from "@/lib/db"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (!session?.userId || session.userId === "demo-admin") {
    return NextResponse.json({ purchases: [] })
  }

  const result = await queryOptional<{
    id: string
    amount_paise: number
    created_at: string
    status: string
    title: string | null
    file_url: string | null
  }>(
    `select p.id, p.amount_paise, p.created_at, p.status, m.title, m.file_url
     from payments p
     left join marketplace_materials m on m.id = p.material_id
     where p.user_id = $1 and p.status = 'paid'
     order by p.created_at desc
     limit 100`,
    [session.userId]
  )

  return NextResponse.json({ purchases: result?.rows || [] })
}
