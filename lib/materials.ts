import { DbMaterial, QueryValue, queryOptional } from '@/lib/db'

export type MaterialInput = {
  title: string
  description?: string
  materialType: string
  programme?: string
  courseCode?: string
  pricePaise?: number
  currency?: string
  fileUrl: string
  previewUrl?: string
  sellerName?: string
  sellerEmail?: string
}

export async function getMaterialListings(materialType?: string, status = 'approved', programme?: string) {
  const params: QueryValue[] = [status]
  let where = 'where status = $1'

  if (materialType) {
    params.push(materialType)
    where += ` and material_type = $${params.length}`
  }

  if (programme) {
    params.push(programme.toUpperCase())
    where += ` and upper(coalesce(programme,'')) = $${params.length}`
  }

  const result = await queryOptional<DbMaterial>(
    `select id, title, description, material_type, programme, course_code, price_paise,
            currency, file_url, preview_url, seller_name, status, created_at
     from marketplace_materials
     ${where}
     order by created_at desc
     limit 60`,
    params
  )

  return result?.rows ?? []
}

export async function createMaterialListing(input: MaterialInput) {
  const result = await queryOptional<{ id: string }>(
    `insert into marketplace_materials
      (title, description, material_type, programme, course_code, price_paise,
       currency, file_url, preview_url, seller_name, seller_email, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending')
     returning id`,
    [
      input.title,
      input.description || null,
      input.materialType,
      input.programme || null,
      input.courseCode || null,
      input.pricePaise || 0,
      input.currency || 'INR',
      input.fileUrl,
      input.previewUrl || null,
      input.sellerName || null,
      input.sellerEmail || null,
    ]
  )

  return result?.rows[0] ?? null
}
