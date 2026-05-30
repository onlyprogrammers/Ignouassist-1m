import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, BookOpen, CheckCircle, Download, Eye, Heart, Shield, ShoppingCart, Star } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AddToCartButton, CheckoutButton } from "@/components/material-actions"
import { PaymentDownloads } from "@/components/payment-downloads"
import SuggestedMaterials from "@/components/suggested-materials"
import { getMaterialById } from "@/lib/materials"
import { absoluteUrl, getMaterialCanonicalPath, getMaterialDescription, getMaterialPath, getMaterialSlug } from "@/lib/seo"

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ uid?: string; payment?: string; session_id?: string; razorpay_payment_link_id?: string }>
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { id: routeValue } = await params
  const { uid } = await searchParams
  const material = await getMaterialById(uid || routeValue)

  if (!material) {
    return {
      title: "IGNOU Material",
      robots: { index: false, follow: true },
    }
  }

  const description = getMaterialDescription(material)
  const canonical = getMaterialCanonicalPath(material)

  return {
    title: `${material.title} | IGNOU ${material.material_type}`,
    description,
    keywords: [
      material.title,
      material.course_code,
      material.programme,
      material.semester,
      material.material_type,
      'IGNOU study material',
      'IGNOU solved assignment',
      'IGNOU notes',
    ].filter(Boolean) as string[],
    alternates: {
      canonical,
    },
    openGraph: {
      title: material.title,
      description,
      type: 'article',
      url: absoluteUrl(canonical),
      images: material.thumbnail_url || material.preview_url
        ? [{ url: material.thumbnail_url || material.preview_url || '', alt: material.title }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: material.title,
      description,
      images: material.thumbnail_url || material.preview_url ? [material.thumbnail_url || material.preview_url || ''] : undefined,
    },
  }
}

export default async function MaterialDetailPage({ params, searchParams }: PageProps) {
  const { id: routeValue } = await params
  const { uid, payment, session_id: rawSessionId, razorpay_payment_link_id } = await searchParams
  const sessionId = rawSessionId || razorpay_payment_link_id
  const lookupId = uid || routeValue
  const material = await getMaterialById(lookupId)

  if (!material) notFound()

  const canonicalPath = getMaterialPath(material)
  if (!uid || routeValue !== getMaterialSlug(material)) {
    const paymentQuery = payment ? `&payment=${encodeURIComponent(payment)}` : ''
    const sessionQuery = sessionId ? `&session_id=${encodeURIComponent(sessionId)}` : ''
    redirect(`${canonicalPath}${paymentQuery}${sessionQuery}`)
  }

  const price = material.price_paise / 100
  const isFree = material.price_paise <= 0
  const cartItem = {
    id: material.id,
    title: material.title,
    programme: material.programme,
    courseCode: material.course_code,
    semester: material.semester,
    materialType: material.material_type,
    pricePaise: material.price_paise,
    image: material.thumbnail_url || material.preview_url,
  }
  const description = getMaterialDescription(material)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: material.title,
    description,
    image: material.thumbnail_url || material.preview_url || absoluteUrl('/placeholder.jpg'),
    sku: material.course_code || material.id,
    brand: { '@type': 'Brand', name: 'IGNOU Study Guide' },
    category: material.material_type,
    offers: {
      '@type': 'Offer',
      priceCurrency: material.currency || 'INR',
      price: String(price),
      availability: 'https://schema.org/InStock',
      url: absoluteUrl(canonicalPath),
    },
    aggregateRating: material.rating ? {
      '@type': 'AggregateRating',
      ratingValue: material.rating,
      reviewCount: material.review_count || 1,
    } : undefined,
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SlidingNavbar />

      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col gap-2 text-[11px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link href="/materials" className="font-medium text-blue-600 hover:text-blue-800">Study materials</Link>
              <span className="text-slate-400">/</span>
              {material.programme ? (
                <>
                  <span className="text-slate-500">{material.programme}</span>
                  <span className="text-slate-400">/</span>
                </>
              ) : null}
              <span className="font-semibold text-slate-900">{material.course_code || material.title}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1">Instant PDF</span>
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1">Approved material</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
          <div className="space-y-5">
            <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
              {payment === "success" && (
                <PaymentDownloads sessionId={sessionId} />
              )}
              {payment === "cancelled" && (
                <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800">
                  Payment was cancelled. You can try again whenever you are ready.
                </div>
              )}

              <div className="grid gap-5 lg:grid-cols-[1.1fr_0.95fr]">
                <div className="space-y-3">
                  {(material.thumbnail_url || material.preview_url) ? (
                    <div className="relative overflow-hidden rounded-[24px] border border-slate-200 bg-slate-100">
                      <img
                        src={material.thumbnail_url || material.preview_url || ''}
                        alt={`${material.title} thumbnail`}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent px-4 py-3 text-white">
                        <p className="text-sm font-semibold">Preview the material</p>
                        <p className="text-xs text-slate-200">Tap preview to open the file and explore the content.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-[4/3] overflow-hidden rounded-[32px] border border-slate-200 bg-slate-100 flex items-center justify-center">
                      <BookOpen className="h-16 w-16 text-slate-400" />
                    </div>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button asChild variant="outline" className="h-11 text-sm">
                      <a href={material.thumbnail_url || material.preview_url || material.file_url || '#'} target="_blank" rel="noopener noreferrer">
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </a>
                    </Button>
                    {material.file_url && (
                      <Button asChild className="h-11 bg-blue-600 text-white hover:bg-blue-700 text-sm">
                        <a href={material.file_url} target="_blank" rel="noopener noreferrer">
                          <Download className="mr-2 h-4 w-4" />
                          Open file
                        </a>
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-blue-100 text-blue-700">PDF</Badge>
                    <Badge variant="outline">{material.material_type}</Badge>
                    {material.course_code && <Badge variant="outline">{material.course_code}</Badge>}
                    {material.semester && <Badge variant="outline">{material.semester}</Badge>}
                  </div>

                  <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{material.title}</h1>

                  <div className="grid gap-3 sm:grid-cols-2 text-sm text-slate-600">
                    <div className="rounded-2xl bg-slate-100 p-3">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Rating</p>
                      <div className="mt-2 flex items-center gap-2 text-slate-900">
                        <Star className="h-4 w-4 text-amber-400" />
                        <span className="text-base font-semibold">{material.rating ? material.rating.toFixed(1) : 'New'}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{material.review_count ?? 0} reviews</p>
                    </div>
                    <div className="rounded-2xl bg-slate-100 p-3">
                      <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Downloads</p>
                      <div className="mt-2 text-xl font-semibold text-slate-900">{material.download_count ?? 0}</div>
                      <p className="mt-1 text-xs text-slate-500">Popular among IGNOU students</p>
                    </div>
                  </div>

                  {material.description && (
                    <p className="text-sm leading-relaxed text-slate-600">{material.description}</p>
                  )}

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-medium text-slate-900">Instant access</p>
                    <p className="mt-1 text-sm text-slate-600">Download the PDF immediately after purchase. No waiting required.</p>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <CheckoutButton materialIds={[material.id]} returnPath={canonicalPath}>
                      Buy Now
                    </CheckoutButton>
                    <AddToCartButton item={cartItem} size="lg" label="Add to Cart" className="w-full justify-center" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-slate-900">Downloadable PDF</p>
                <p className="mt-2 text-sm text-slate-600">Complete exam-focused material with quick access for revision and solved questions.</p>
                <div className="mt-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Price</p>
                    <p className="text-2xl font-bold text-slate-900">{isFree ? 'Free' : `₹${price}`}</p>
                  </div>
                  <div className="rounded-2xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">Instant</div>
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-slate-900">Secure checkout</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="mt-1 h-4 w-4 text-green-600" />
                    Verified material for IGNOU courses.
                  </li>
                  <li className="flex items-start gap-2">
                    <Shield className="mt-1 h-4 w-4 text-blue-600" />
                    Safe and secure payment.
                  </li>
                  <li className="flex items-start gap-2">
                    <BookOpen className="mt-1 h-4 w-4 text-indigo-600" />
                    Designed for quick exam revision.
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">Material summary</p>
              <dl className="mt-5 space-y-4 text-sm text-slate-600">
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-700">Course code</dt>
                  <dd>{material.course_code || 'N/A'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-700">Programme</dt>
                  <dd>{material.programme || 'General'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-700">Semester</dt>
                  <dd>{material.semester || 'Any'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-700">Type</dt>
                  <dd>{material.material_type}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-medium text-slate-700">Availability</dt>
                  <dd>{isFree ? 'Free download' : 'Paid access'}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-[24px] border border-slate-200 bg-blue-50 p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">Why students choose this</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="mt-1 h-4 w-4 text-green-600" />
                  Fast download with full PDF access.
                </li>
                <li className="flex items-start gap-2">
                  <Shield className="mt-1 h-4 w-4 text-blue-600" />
                  Trusted source for IGNOU preparation.
                </li>
                <li className="flex items-start gap-2">
                  <BookOpen className="mt-1 h-4 w-4 text-indigo-600" />
                  Content formatted for exam revision.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-10">
        <div className="grid gap-5 lg:grid-cols-2">
          <SuggestedMaterials
            title="Similar products"
            subtitle="Handpicked for your exam prep."
            query="popular"
            limit={4}
          />
          <SuggestedMaterials
            title="Newly added"
            subtitle="Fresh uploads from the marketplace."
            query="created_at"
            limit={4}
          />
        </div>
      </section>
    </main>
  )
}
