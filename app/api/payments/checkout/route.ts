import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'
import { getCurrentSession } from '@/lib/auth-server'
import { getMaterialPath } from '@/lib/seo'

export const runtime = 'nodejs'

type CheckoutMaterial = {
  id: string
  title: string
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  currency: string
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const materialId = String(body.materialId || '').trim()
    const materialIds = Array.isArray(body.materialIds)
      ? body.materialIds.map((id: unknown) => String(id).trim()).filter(Boolean)
      : []
    const checkoutIds = Array.from(new Set(materialIds.length > 0 ? materialIds : [materialId].filter(Boolean)))

    if (checkoutIds.length === 0) {
      return NextResponse.json({ error: 'Select at least one material' }, { status: 400 })
    }

    const materialResult = await queryOptional<CheckoutMaterial>(
      `select id, title, material_type, programme, course_code, semester, price_paise, currency
       from marketplace_materials
       where id = any($1::uuid[]) and status = 'approved'`,
      [checkoutIds]
    )

    const materials: CheckoutMaterial[] = materialResult?.rows ?? []
    if (materials.length === 0) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 })
    }

    const paidMaterials = materials.filter((material: CheckoutMaterial) => material.price_paise > 0)
    if (paidMaterials.length === 0) {
      return NextResponse.json({ free: true, url: '/cart?checkout=free' })
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: 'Razorpay is not configured' }, { status: 503 })
    }

    const authSession = await getCurrentSession(request)
    if (!authSession || authSession.userId === 'demo-admin') {
      return NextResponse.json({ error: 'Please sign in before purchasing paid material' }, { status: 401 })
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin
    const rawReturnPath = String(body.returnPath || (paidMaterials.length === 1 ? getMaterialPath(paidMaterials[0]) : '/cart'))
    const returnPath = rawReturnPath.startsWith('/') ? rawReturnPath : '/cart'
    const separator = returnPath.includes('?') ? '&' : '?'

    const linkPayload: Record<string, unknown> = {
      amount: paidMaterials.reduce((total: number, material: CheckoutMaterial) => total + material.price_paise, 0),
      currency: paidMaterials[0].currency.toUpperCase(),
      accept_partial: false,
      description: paidMaterials.length === 1 ? paidMaterials[0].title : `${paidMaterials.length} study materials`,
      callback_url: `${siteUrl}${returnPath}${separator}payment=success`,
      callback_method: 'get',
      reference_id: authSession.userId,
      notes: {
        materialIds: paidMaterials.map((material: CheckoutMaterial) => material.id).join(','),
        userId: authSession.userId,
      },
    }

    if (authSession.email) {
      linkPayload.customer = { email: authSession.email }
    }
    const authHeader = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')
    const razorpayResponse = await fetch('https://api.razorpay.com/v1/payment_links', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(linkPayload),
    })

    const paymentLink = await razorpayResponse.json()
    if (!razorpayResponse.ok) {
      return NextResponse.json({ error: paymentLink.error?.description || 'Razorpay checkout failed' }, { status: 502 })
    }


    await queryOptional(
      `insert into payments
        (user_id, material_id, stripe_checkout_session_id, razorpay_payment_link_id, amount_paise, currency, status)
       values ($1, $2, $3, $3, $4, $5, 'created')`,
      [
        authSession.userId,
        paidMaterials.length === 1 ? paidMaterials[0].id : null,
        paymentLink.id,
        paidMaterials.reduce((total: number, material: CheckoutMaterial) => total + material.price_paise, 0),
        paidMaterials[0].currency,
      ]
    )

    return NextResponse.json({ url: paymentLink.short_url, linkId: paymentLink.id })
  } catch (error) {
    console.error('Checkout failed:', error)
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
