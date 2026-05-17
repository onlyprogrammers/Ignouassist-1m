import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, BookOpen, CheckCircle, Download, Eye, Shield, ShoppingCart, Star } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AddToCartButton, CheckoutButton } from "@/components/material-actions"
import { PaymentDownloads } from "@/components/payment-downloads"
import { getMaterialById } from "@/lib/materials"

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ payment?: string; session_id?: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const material = await getMaterialById(id)

  return {
    title: material ? `${material.title} Checkout` : "Material Checkout",
  }
}

export default async function MaterialDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params
  const { payment, session_id: sessionId } = await searchParams
  const material = await getMaterialById(id)

  if (!material) notFound()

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

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <Link href="/materials" className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800">
            <ArrowLeft className="h-4 w-4" />
            Back to marketplace
          </Link>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        <div className="grid gap-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-xl lg:grid-cols-[1fr_1.1fr]">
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
                className="w-full max-h-56 object-cover"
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
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-100 text-blue-700">{material.material_type}</Badge>
              {material.programme && <Badge variant="outline">{material.programme.toUpperCase()}</Badge>}
              {material.course_code && <Badge variant="outline">{material.course_code}</Badge>}
              {material.semester && <Badge variant="outline">{material.semester}</Badge>}
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{material.title}</h1>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="flex text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              Trusted by IGNOU students
            </div>
            {material.description && (
              <p className="leading-relaxed text-gray-600">{material.description}</p>
            )}

            <Card className="border-blue-100 bg-blue-50/60">
              <CardContent className="p-5">
                <p className="text-sm text-gray-500">Price</p>
                <div className="mt-1 text-4xl font-bold text-gray-900">
                  {isFree ? "Free" : `Rs ${price}`}
                </div>

                <div className="mt-5 space-y-3">
                  {isFree ? (
                    <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                      <a href={`/api/materials/${material.id}/download`} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4" />
                        Download Free
                      </a>
                    </Button>
                  ) : (
                    <>
                      <CheckoutButton materialIds={[material.id]} returnPath={`/materials/${material.id}`}>
                        Buy Now
                      </CheckoutButton>
                      <AddToCartButton item={cartItem} size="default" label="Add to Cart" className="w-full justify-center" />
                    </>
                  )}

                  {(material.thumbnail_url || material.preview_url) && (
                    <Button asChild variant="outline" className="w-full bg-transparent">
                      <a href={material.thumbnail_url || material.preview_url || ''} target="_blank" rel="noopener noreferrer">
                        <Eye className="h-4 w-4" />
                        Preview
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-blue-50 p-4">
                <BookOpen className="mb-2 h-5 w-5 text-blue-600" />
                <p className="text-sm font-medium text-gray-900">Approved material</p>
              </div>
              <div className="rounded-lg bg-green-50 p-4">
                <Shield className="mb-2 h-5 w-5 text-green-600" />
                <p className="text-sm font-medium text-gray-900">Secure checkout</p>
              </div>
              <div className="rounded-lg bg-purple-50 p-4">
                <CheckCircle className="mb-2 h-5 w-5 text-purple-600" />
                <p className="text-sm font-medium text-gray-900">Instant access</p>
              </div>
            </div>
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <ShoppingCart className="h-3.5 w-3.5" />
              Buy instantly or add this material to your cart for later.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
