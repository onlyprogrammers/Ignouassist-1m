import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'
import { getMaterialsByIds } from '@/lib/materials'
import { getCurrentSession } from '@/lib/auth-server'

export const runtime = 'nodejs'

type PaidMaterialDownload = {
  id: string
  title: string
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('session_id')
      || request.nextUrl.searchParams.get('razorpay_payment_link_id')
      || ''

    if (!sessionId) {
      return NextResponse.json({ error: 'session_id is required' }, { status: 400 })
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return NextResponse.json({ error: 'Razorpay is not configured' }, { status: 503 })
    }

    const authHeader = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64')
    const razorpayResponse = await fetch(`https://api.razorpay.com/v1/payment_links/${encodeURIComponent(sessionId)}`, {
      headers: {
        Authorization: `Basic ${authHeader}`,
      },
    })
    const session = await razorpayResponse.json()

    if (!razorpayResponse.ok) {
      return NextResponse.json({ error: session.error?.description || 'Payment session not found' }, { status: 404 })
    }

    if (session.status !== 'paid') {
      return NextResponse.json({ error: 'Payment is not complete yet' }, { status: 402 })
    }

    const materialIds = String(session.notes?.materialIds || '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)

    const materials = await getMaterialsByIds(materialIds)
    const authSession = await getCurrentSession(request)
    const userId = authSession?.userId && authSession.userId !== 'demo-admin'
      ? authSession.userId
      : String(session.notes?.userId || '')

    const paymentId = Array.isArray(session.payments) && session.payments.length > 0
      ? String(session.payments[0]?.id || '')
      : null

    await queryOptional(
      `update payments
       set status = 'paid',
           stripe_payment_intent_id = $2,
           razorpay_payment_id = $2,
           updated_at = now()
       where stripe_checkout_session_id = $1
          or razorpay_payment_link_id = $1`,
      [sessionId, paymentId]
    )

    if (userId) {
      await Promise.all(materials.map((material: PaidMaterialDownload) => queryOptional(
        `insert into material_entitlements (user_id, material_id, source, stripe_checkout_session_id, razorpay_payment_link_id)
         values ($1, $2, 'purchase', $3, $3)
         on conflict (user_id, material_id)
         do update set
           stripe_checkout_session_id = excluded.stripe_checkout_session_id,
           razorpay_payment_link_id = excluded.razorpay_payment_link_id`,
        [userId, material.id, sessionId]
      )))
    }

    return NextResponse.json({
      downloads: materials.map((material: PaidMaterialDownload) => ({
        id: material.id,
        title: material.title,
        fileUrl: `/api/materials/${material.id}/download`,
      })),
    })
  } catch (error) {
    console.error('Payment session verification failed:', error)
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 })
  }
}
