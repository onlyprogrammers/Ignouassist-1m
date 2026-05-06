import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'
import { getMaterialsByIds } from '@/lib/materials'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('session_id') || ''

    if (!sessionId) {
      return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: 'Stripe is not configured' }, { status: 503 })
    }

    const stripeResponse = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: {
        Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      },
    })
    const session = await stripeResponse.json()

    if (!stripeResponse.ok) {
      return NextResponse.json({ error: session.error?.message || 'Payment session not found' }, { status: 404 })
    }

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment is not complete yet' }, { status: 402 })
    }

    const materialIds = String(session.metadata?.materialIds || '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)

    const materials = await getMaterialsByIds(materialIds)

    await queryOptional(
      `update payments
       set status = 'paid', stripe_payment_intent_id = $2, updated_at = now()
       where stripe_checkout_session_id = $1`,
      [sessionId, session.payment_intent || null]
    )

    return NextResponse.json({
      downloads: materials.map((material) => ({
        id: material.id,
        title: material.title,
        fileUrl: material.file_url,
      })),
    })
  } catch (error) {
    console.error('Payment session verification failed:', error)
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 })
  }
}
