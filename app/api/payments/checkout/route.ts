import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'
import { getCurrentSession } from '@/lib/auth-server'

export const runtime = 'nodejs'

type CheckoutMaterial = {
  id: string
  title: string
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

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: 'Stripe is not configured' }, { status: 503 })
    }

    const materialResult = await queryOptional<CheckoutMaterial>(
      `select id, title, price_paise, currency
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

    const authSession = await getCurrentSession(request)
    if (!authSession || authSession.userId === 'demo-admin') {
      return NextResponse.json({ error: 'Please sign in before purchasing paid material' }, { status: 401 })
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin
    const rawReturnPath = String(body.returnPath || (paidMaterials.length === 1 ? `/materials/${paidMaterials[0].id}` : '/cart'))
    const returnPath = rawReturnPath.startsWith('/') ? rawReturnPath : '/cart'
    const separator = returnPath.includes('?') ? '&' : '?'

    const stripeBody = new URLSearchParams()
    stripeBody.set('mode', 'payment')
    paidMaterials.forEach((material: CheckoutMaterial, index: number) => {
      stripeBody.set(`line_items[${index}][price_data][currency]`, material.currency.toLowerCase())
      stripeBody.set(`line_items[${index}][price_data][product_data][name]`, material.title)
      stripeBody.set(`line_items[${index}][price_data][unit_amount]`, String(material.price_paise))
      stripeBody.set(`line_items[${index}][quantity]`, '1')
    })
    stripeBody.set('success_url', `${siteUrl}${returnPath}${separator}payment=success&session_id={CHECKOUT_SESSION_ID}`)
    stripeBody.set('cancel_url', `${siteUrl}${returnPath}${separator}payment=cancelled`)
    stripeBody.set('metadata[materialIds]', paidMaterials.map((material: CheckoutMaterial) => material.id).join(','))
    stripeBody.set('metadata[userId]', authSession.userId)

    const stripeResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: stripeBody,
    })

    const session = await stripeResponse.json()
    if (!stripeResponse.ok) {
      return NextResponse.json({ error: session.error?.message || 'Stripe checkout failed' }, { status: 502 })
    }

    await queryOptional(
      `insert into payments
        (user_id, material_id, stripe_checkout_session_id, amount_paise, currency, status)
       values ($1, $2, $3, $4, $5, 'created')`,
      [
        authSession.userId,
        paidMaterials.length === 1 ? paidMaterials[0].id : null,
        session.id,
        paidMaterials.reduce((total: number, material: CheckoutMaterial) => total + material.price_paise, 0),
        paidMaterials[0].currency,
      ]
    )

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Checkout failed:', error)
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 })
  }
}
