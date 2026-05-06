import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, BookOpen, CheckCircle, Download, Eye, Shield } from "lucide-react"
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
    image: material.preview_url,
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

      <section className="container mx-auto grid gap-6 px-4 py-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          {payment === "success" && (
            <PaymentDownloads sessionId={sessionId} />
          )}
          {payment === "cancelled" && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
              Payment was cancelled. You can try again whenever you are ready.
            </div>
          )}

          <div className="aspect-video overflow-hidden rounded-lg border bg-white shadow-sm">
            <img
              src={material.preview_url || "/placeholder.svg"}
              alt={material.title}
              className="h-full w-full object-cover"
            />
          </div>

          <Card>
            <CardContent className="p-5">
              <div className="mb-4 flex flex-wrap gap-2">
                <Badge className="bg-blue-100 text-blue-700">{material.material_type}</Badge>
                {material.programme && <Badge variant="outline">{material.programme.toUpperCase()}</Badge>}
                {material.course_code && <Badge variant="outline">{material.course_code}</Badge>}
                {material.semester && <Badge variant="outline">{material.semester}</Badge>}
              </div>
              <h1 className="text-2xl font-bold text-gray-900">{material.title}</h1>
              {material.description && (
                <p className="mt-3 leading-relaxed text-gray-600">{material.description}</p>
              )}

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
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
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardContent className="p-5">
            <p className="text-sm text-gray-500">Total</p>
            <div className="mt-1 text-3xl font-bold text-gray-900">
              {isFree ? "Free" : `Rs ${price}`}
            </div>

            <div className="mt-5 space-y-3">
              {isFree ? (
                <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                  <a href={material.file_url} target="_blank" rel="noopener noreferrer">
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

              {material.preview_url && (
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <a href={material.preview_url} target="_blank" rel="noopener noreferrer">
                    <Eye className="h-4 w-4" />
                    Preview
                  </a>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
