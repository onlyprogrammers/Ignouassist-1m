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
        <div className="container mx-auto px-4 py-5">
          <Link href="/materials" className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-4 w-4" />
            Back to marketplace
          </Link>
        </div>
      </section>

      <section className="container mx-auto px-4 py-6">
        <div className="grid gap-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-xl lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-4">
          {payment === "success" && (
            <PaymentDownloads sessionId={sessionId} />
          )}
          {payment === "cancelled" && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
              Payment was cancelled. You can try again whenever you are ready.
            </div>
          )}

          {(material.thumbnail_url || material.preview_url) && (
            <div className="overflow-hidden rounded-xl border bg-gray-50">
              <img
                src={material.thumbnail_url || material.preview_url || ''}
                alt={`${material.title} thumbnail`}
                className="w-full max-h-44 object-cover"
              />
            </div>
          )}

          {isFree && /\.pdf($|\?)/i.test(material.file_url) && (
            <div className="rounded-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between bg-gray-50 border-b border-gray-200 px-4 py-2">
                <span className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5" /> PDF Preview
                </span>
                <a
                href={`/api/materials/${material.id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                >
                  Open full screen <ArrowLeft className="h-3 w-3 rotate-[135deg]" />
                </a>
              </div>
              <iframe
                src={`${material.file_url}#toolbar=0&view=FitH`}
                className="w-full h-[480px]"
                title={material.title}
              />
            </div>
          )}

          {!isFree && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-center">
              <Eye className="h-8 w-8 text-blue-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-700">Purchase to view the full PDF</p>
              <p className="text-xs text-gray-500 mt-1">Preview available after payment</p>
            </div>
          )}

          {!material.thumbnail_url && !material.preview_url && !isFree && (
            <div className="aspect-video overflow-hidden rounded-xl border bg-gray-100 flex items-center justify-center">
              <BookOpen className="h-16 w-16 text-gray-300" />
            </div>
          )}
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap gap-2 text-[10px]">
              <Badge className="bg-blue-100 text-blue-700">{material.material_type}</Badge>
              {material.course_code && <Badge variant="outline">{material.course_code}</Badge>}
              {material.semester && <Badge variant="outline">{material.semester}</Badge>}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight">{material.title}</h1>
            <div className="grid gap-2 sm:grid-cols-2 text-sm text-gray-500">
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 text-amber-500" />
                  {material.rating ? material.rating.toFixed(1) : 'New'}
                </span>
                <span className="inline-flex items-center gap-1">({material.review_count ?? 0} reviews)</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <Download className="h-4 w-4" />
                  {material.download_count ?? 0} downloads
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {material.view_count ?? 0} views
                </span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-4 w-4" />
                  {material.likes_count ?? 0} likes
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
              <div className="inline-flex items-center gap-1 text-[11px] text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-current" />
                ))}
              </div>
              <span>Trusted by IGNOU students</span>
            </div>
            {material.description && (
              <p className="text-sm leading-relaxed text-gray-600">{material.description}</p>
            )}

            <Card className="border-blue-100 bg-blue-50/60">
              <CardContent className="p-4">
                <p className="text-xs text-gray-500">Price</p>
                <div className="mt-1 text-3xl font-bold text-gray-900">
                  {isFree ? "Free" : `Rs ${price}`}
                </div>

                <div className="mt-4 space-y-2">
                  {isFree ? (
                    <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                      <a href={`/api/materials/${material.id}/download`} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4" />
                        Download Free
                      </a>
                    </Button>
                  ) : (
                    <>
                      <CheckoutButton materialIds={[material.id]} returnPath={canonicalPath}>
                        Buy Now
                      </CheckoutButton>
                      <AddToCartButton item={cartItem} size="default" label="Add to Cart" className="w-full justify-center" />
                    </>
                  )}

                  {(material.thumbnail_url || material.preview_url) && (
                    <Button asChild variant="outline" className="w-full bg-transparent text-[12px] h-10">
                      <a href={material.thumbnail_url || material.preview_url || ''} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4" />
                        Preview
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg bg-blue-50 p-3">
                <BookOpen className="mb-1.5 h-4 w-4 text-blue-600" />
                <p className="text-xs font-medium text-gray-900">Approved material</p>
              </div>
              <div className="rounded-lg bg-green-50 p-3">
                <Shield className="mb-1.5 h-4 w-4 text-green-600" />
                <p className="text-xs font-medium text-gray-900">Secure checkout</p>
              </div>
              <div className="rounded-lg bg-purple-50 p-3">
                <CheckCircle className="mb-1.5 h-4 w-4 text-purple-600" />
                <p className="text-xs font-medium text-gray-900">Instant access</p>
              </div>
            </div>
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <ShoppingCart className="h-3.5 w-3.5" />
              Buy instantly or add this material to your cart for later.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-12">
        <SuggestedMaterials />
      </section>
    </main>
  )
}
