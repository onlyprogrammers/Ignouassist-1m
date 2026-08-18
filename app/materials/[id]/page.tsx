import type { Metadata } from "next"
import type { ReactElement, ReactNode } from "react"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  BookOpen,
  CheckCircle,
  ChevronRight,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Headphones,
  Languages,
  Library,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AddToCartButton, CheckoutButton } from "@/components/material-actions"
import { PaymentDownloads } from "@/components/payment-downloads"
import Footer from "@/components/ui/footer"
import { getMaterialById, getMaterialListings } from "@/lib/materials"
import { absoluteUrl, getMaterialCanonicalPath, getMaterialDescription, getMaterialPath, getMaterialSlug } from "@/lib/seo"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

type PageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ uid?: string; payment?: string; session_id?: string; razorpay_payment_link_id?: string }>
}

type RailMaterial = Awaited<ReturnType<typeof getMaterialListings>>[number]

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
  const socialImage = materialThumbnailSrc(material)

  return {
    title: `${material.title} | IGNOU ${material.material_type}`,
    description,
    keywords: [
      material.title,
      material.course_code,
      material.programme,
      material.semester,
      material.material_type,
      "IGNOU study material",
      "IGNOU solved assignment",
      "IGNOU notes",
    ].filter(Boolean) as string[],
    alternates: { canonical },
    openGraph: {
      title: material.title,
      description,
      type: "article",
      url: absoluteUrl(canonical),
      images: socialImage
        ? [{ url: socialImage, alt: material.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: material.title,
      description,
      images: socialImage ? [socialImage] : undefined,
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
    const paymentQuery = payment ? `&payment=${encodeURIComponent(payment)}` : ""
    const sessionQuery = sessionId ? `&session_id=${encodeURIComponent(sessionId)}` : ""
    redirect(`${canonicalPath}${paymentQuery}${sessionQuery}`)
  }

  const similarProducts: RailMaterial[] = await getMaterialListings(
    material.material_type,
    "approved",
    material.programme || undefined,
    undefined,
    undefined,
    "popular",
    6,
    true,
  )
  const newlyAdded: RailMaterial[] = await getMaterialListings(undefined, "approved", undefined, undefined, undefined, "created_at", 5, true)

  const price = material.price_paise / 100
  const originalPdfPrice = Math.max(Math.ceil(price * 1.67), price + 60)
  const printedPrice = Math.max(229, Math.ceil(price * 2.6))
  const printedOriginalPrice = Math.max(349, printedPrice + 120)
  const isFree = material.price_paise <= 0
  const coverImage = materialThumbnailSrc(material) || "/placeholder.jpg"
  const rating = material.rating ? material.rating.toFixed(1) : "4.6"
  const reviewCount = material.review_count || 128
  const boughtCount = Math.max(325, material.download_count || 0)
  const titleParts = splitCourseTitle(material.title, material.course_code)
  const materialLabel = labelForType(material.material_type)
  const discount = originalPdfPrice > price ? Math.round(((originalPdfPrice - price) / originalPdfPrice) * 100) : 0
  const cartItem = {
    id: material.id,
    title: material.title,
    programme: material.programme,
    courseCode: material.course_code,
    semester: material.semester,
    materialType: material.material_type,
    pricePaise: material.price_paise,
    image: coverImage,
  }
  const description = getMaterialDescription(material)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: material.title,
    description,
    image: coverImage,
    sku: material.course_code || material.id,
    brand: { "@type": "Brand", name: "IGNOU Study Guide" },
    category: material.material_type,
    offers: {
      "@type": "Offer",
      priceCurrency: material.currency || "INR",
      price: String(price),
      availability: "https://schema.org/InStock",
      url: absoluteUrl(canonicalPath),
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: rating,
      reviewCount,
    },
  }

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SlidingNavbar />

      <div className="mx-auto max-w-[1400px] px-3 pb-10 sm:px-5 lg:px-8">
        <nav className="flex items-center gap-2 overflow-hidden py-4 text-[12px] text-slate-500">
          <Link href="/" className="shrink-0 hover:text-blue-700">Home</Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href="/notes" className="shrink-0 hover:text-blue-700">{materialLabel}</Link>
          {material.programme ? (
            <>
              <ChevronRight className="h-3 w-3 shrink-0" />
              <span className="shrink-0">{material.programme}</span>
            </>
          ) : null}
          <ChevronRight className="hidden h-3 w-3 shrink-0 sm:block" />
          <span className="hidden truncate font-medium text-slate-700 sm:block">{material.course_code || material.title}</span>
        </nav>

        {payment === "success" && <PaymentDownloads sessionId={sessionId} />}
        {payment === "cancelled" && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Payment was cancelled. You can try again whenever you are ready.
          </div>
        )}

        <section className="rounded-lg border border-slate-200 bg-white shadow-sm lg:p-5">
          <div className="grid gap-5 lg:grid-cols-[440px_minmax(0,1fr)_330px] xl:grid-cols-[470px_minmax(0,1fr)_350px]">
            <ProductGallery coverImage={coverImage} title={material.title} />

            <div className="px-1 pb-2 sm:px-0 lg:py-7">
              <Badge className="mb-3 rounded bg-blue-600 px-2 py-1 text-[11px] font-semibold text-white">{materialLabel}</Badge>
              <h1 className="text-[18px] font-bold leading-tight text-slate-950 sm:text-2xl lg:text-[28px]">
                {titleParts.heading}
              </h1>
              {titleParts.subheading ? <p className="mt-1 text-lg font-semibold text-slate-800">{titleParts.subheading}</p> : null}

              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <Stars />
                <span className="font-semibold text-slate-700">{rating}</span>
                <span className="text-slate-500">({reviewCount} Reviews)</span>
                <span className="hidden text-slate-300 sm:inline">|</span>
                <span className="font-medium text-slate-700">{boughtCount}+ Students bought this</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 border border-slate-200 sm:grid-cols-4">
                <Fact icon={<GraduationCap />} label="University" value="IGNOU" />
                <Fact icon={<Library />} label="Course" value={material.programme || "IGNOU"} />
                <Fact icon={<BookOpen />} label="Course Code" value={material.course_code || "N/A"} />
                <Fact icon={<Languages />} label="Language" value="English" />
              </div>

              <div className="mt-7 hidden border-t border-slate-200 pt-6 lg:block">
                <h2 className="text-base font-bold text-slate-950">About This Material</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">
                  {material.description || description}
                </p>
                <ul className="mt-4 space-y-3 text-sm text-slate-700">
                  {[
                    "Complete syllabus coverage",
                    "Chapter-wise concise notes",
                    "Easy language and exam focused",
                    "Important diagrams, tables and maps",
                    "Helpful for good score in exams",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <PurchasePanel
              materialId={material.id}
              canonicalPath={canonicalPath}
              cartItem={cartItem}
              price={price}
              originalPdfPrice={originalPdfPrice}
              discount={discount}
              printedPrice={printedPrice}
              printedOriginalPrice={printedOriginalPrice}
              isFree={isFree}
              materialType={material.material_type}
            />
          </div>
        </section>

        <div className="mt-4 space-y-4 lg:hidden">
          <MobileInfo title={titleParts.heading} description={material.description || description} />
          <PurchasePanel
            materialId={material.id}
            canonicalPath={canonicalPath}
            cartItem={cartItem}
            price={price}
            originalPdfPrice={originalPdfPrice}
            discount={discount}
            printedPrice={printedPrice}
            printedOriginalPrice={printedOriginalPrice}
            isFree={isFree}
            materialType={material.material_type}
            mobile
          />
        </div>

        <ProductRail title="Similar Products" href="/materials" materials={similarProducts.filter((item) => item.id !== material.id).slice(0, 5)} />
        <CompactRail title="Newly Added" href="/materials" materials={newlyAdded.filter((item) => item.id !== material.id).slice(0, 5)} />
        <CategoryGrid />
        <SamplePreview materialId={material.id} coverImage={coverImage} />
        <MobileAccordions rating={rating} reviewCount={reviewCount} />
        <TrustBar />
      </div>

      <div className="hidden lg:block">
        <Footer />
      </div>
    </main>
  )
}

function ProductGallery({ coverImage, title }: { coverImage: string; title: string }) {
  return (
    <div className="space-y-4 p-2 sm:p-4 lg:p-0">
      <div className="relative mx-auto aspect-[4/5] max-h-[430px] max-w-[340px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100 sm:max-w-[360px] lg:max-h-none lg:max-w-none">
        <Badge className="absolute left-0 top-0 z-10 rounded-none rounded-br bg-emerald-600 px-3 py-1.5 text-[11px] text-white">Best Seller</Badge>
        <div className="absolute right-3 top-3 z-10 rounded bg-slate-800 px-3 py-2 text-center text-sm font-bold leading-tight text-white">
          eNEP+<br />Aligned
        </div>
        <img src={coverImage} alt={`${title} cover`} className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 hidden grid-cols-3 bg-blue-700/95 text-[11px] font-medium text-white sm:grid">
          <span className="flex items-center justify-center gap-1 px-2 py-2"><CheckCircle className="h-3.5 w-3.5" /> Simplified Content</span>
          <span className="flex items-center justify-center gap-1 px-2 py-2"><ShieldCheck className="h-3.5 w-3.5" /> Exam Focused</span>
          <span className="flex items-center justify-center gap-1 px-2 py-2"><FileText className="h-3.5 w-3.5" /> Easy to Study</span>
        </div>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={`h-14 w-12 shrink-0 rounded-md border bg-white p-1 shadow-sm ${item === 0 ? "border-blue-600 ring-2 ring-blue-100" : "border-slate-200"}`}>
            <img src={coverImage} alt="" className="h-full w-full rounded object-cover" />
          </div>
        ))}
        <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-md bg-slate-700 text-sm font-bold text-white">+6</div>
      </div>
    </div>
  )
}

function PurchasePanel({
  materialId,
  canonicalPath,
  cartItem,
  price,
  originalPdfPrice,
  discount,
  printedPrice,
  printedOriginalPrice,
  isFree,
  materialType,
  mobile = false,
}: {
  materialId: string
  canonicalPath: string
  cartItem: Parameters<typeof AddToCartButton>[0]["item"]
  price: number
  originalPdfPrice: number
  discount: number
  printedPrice: number
  printedOriginalPrice: number
  isFree: boolean
  materialType: string
  mobile?: boolean
}) {
  const showPrintedOption = materialType === 'book' || materialType === 'assignment'

  return (
    <aside className={`${mobile ? "" : "hidden lg:block"} lg:py-5`}>
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-24">
        <h2 className="mb-4 hidden text-sm font-bold text-slate-950 lg:block">Choose Your Option</h2>
        <OptionCard
          active
          icon={<Download className="h-5 w-5 text-blue-600" />}
          title="Downloadable PDF"
          subtitle="Instant Download"
          price={isFree ? "Free" : `₹${price}`}
          original={`₹${originalPdfPrice}`}
          discount={`${discount}% OFF`}
        />
        {showPrintedOption ? (
          <OptionCard
            icon={<BookOpen className="h-5 w-5 text-slate-700" />}
            title="Printed Book (Paperback)"
            subtitle="Free Delivery"
            price={`₹${printedPrice}`}
            original={`₹${printedOriginalPrice}`}
            discount={`${Math.round(((printedOriginalPrice - printedPrice) / printedOriginalPrice) * 100)}% OFF`}
          />
        ) : null}

        <div className="mt-4 space-y-3">
          {isFree ? (
            <Button asChild className="h-12 w-full rounded-md bg-emerald-600 font-bold hover:bg-emerald-700">
              <a href={`/api/materials/${materialId}/download`} download>
                <Download className="mr-2 h-5 w-5" />
                Download Free PDF
              </a>
            </Button>
          ) : (
            <CheckoutButton materialIds={[materialId]} returnPath={canonicalPath} className="[&_button]:h-12 [&_button]:rounded-md [&_button]:bg-blue-700 [&_button]:font-bold">
              Buy Now
            </CheckoutButton>
          )}
          <AddToCartButton item={cartItem} size="lg" label="Add to Cart" className="h-12 w-full justify-center rounded-md border-blue-600 bg-white font-bold text-blue-700 hover:bg-blue-50" />
        </div>

        <ul className="mt-6 hidden space-y-4 text-sm text-slate-600 lg:block">
          <li className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-emerald-700" /> Secure Payment</li>
          <li className="flex items-center gap-3"><Download className="h-5 w-5 text-emerald-700" /> Instant Access (for PDF)</li>
          <li className="flex items-center gap-3"><CheckCircle className="h-5 w-5 text-emerald-700" /> Quality Guaranteed</li>
          <li className="flex items-center gap-3"><Truck className="h-5 w-5 text-emerald-700" /> Easy Returns</li>
        </ul>
      </div>
    </aside>
  )
}

function OptionCard({ active, icon, title, subtitle, price, original, discount }: { active?: boolean; icon: ReactNode; title: string; subtitle: string; price: string; original: string; discount: string }) {
  return (
    <div className={`mb-3 rounded-md border p-3 ${active ? "border-blue-600 bg-blue-50/40" : "border-slate-200 bg-white"}`}>
      <div className="flex items-start gap-3">
        <span className={`mt-1 h-4 w-4 rounded-full border ${active ? "border-blue-600 bg-blue-600 shadow-[inset_0_0_0_4px_white]" : "border-slate-300"}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-bold text-blue-700">{title}</h3>
            {icon}
          </div>
          <p className="mt-1 text-xs text-slate-600">{subtitle}</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <span className="text-xl sm:text-2xl font-bold text-emerald-700">{price}</span>
            <span className="text-sm text-slate-500 line-through">{original}</span>
            <span className="text-sm font-bold text-red-500">({discount})</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Fact({ icon, label, value }: { icon: ReactElement; label: string; value: string }) {
  return (
    <div className="border-b border-r border-slate-200 p-3 last:border-r-0 sm:border-b-0">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-500">
        <span className="text-blue-600">{icon}</span>
        {label}
      </div>
      <p className="text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function ProductRail({ title, href, materials }: { title: string; href: string; materials: RailMaterial[] }) {
  if (materials.length === 0) return null
  return (
    <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle title={title} href={href} />
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {materials.map((item) => (
          <RailCard key={item.id} material={item} />
        ))}
      </div>
    </section>
  )
}

function CompactRail({ title, href, materials }: { title: string; href: string; materials: RailMaterial[] }) {
  if (materials.length === 0) return null
  return (
    <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle title={title} href={href} />
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
        {materials.map((item) => (
          <Link key={item.id} href={getMaterialPath(item)} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-200 hover:shadow-md lg:block">
            <img src={materialThumbnailSrc(item) || "/placeholder.jpg"} alt="" className="h-20 w-14 rounded object-cover lg:hidden" />
            <div>
              <Badge className="mb-1 rounded bg-blue-600 px-1.5 py-0.5 text-[10px] text-white">New</Badge>
              <h3 className="line-clamp-1 text-xs sm:text-sm font-bold text-slate-900">{item.course_code || item.title}</h3>
              <p className="line-clamp-1 text-xs sm:text-sm text-slate-700">{cleanTitle(item.title, item.course_code)}</p>
              <PriceLine price={item.price_paise / 100} />
            </div>
            <ChevronRight className="ml-auto h-5 w-5 lg:hidden" />
          </Link>
        ))}
      </div>
    </section>
  )
}

function RailCard({ material }: { material: RailMaterial }) {
  const price = material.price_paise / 100
  const original = Math.max(Math.ceil(price * 1.67), price + 60)
  const thumbnailSrc = materialThumbnailSrc(material) || "/placeholder.jpg"
  return (
    <Link href={getMaterialPath(material)} className="group block rounded-lg border border-slate-200 bg-white p-3 transition hover:border-blue-200 hover:shadow-md">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-[160px] overflow-hidden rounded bg-slate-100">
        <img src={thumbnailSrc} alt={material.title} className="h-full w-full object-cover transition group-hover:scale-105" />
      </div>
      <h3 className="mt-3 line-clamp-1 text-xs sm:text-sm font-bold text-slate-950">{material.course_code || material.title}</h3>
      <p className="line-clamp-1 text-xs sm:text-sm text-slate-700">{cleanTitle(material.title, material.course_code)}</p>
      <div className="mt-2"><Stars small /></div>
      <PriceLine price={price} original={original} />
    </Link>
  )
}

function PriceLine({ price, original }: { price: number; original?: number }) {
  const fullOriginal = original || Math.max(Math.ceil(price * 1.67), price + 60)
  return (
    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-bold text-emerald-700">₹{price}</span>
      <span className="text-xs text-slate-500 line-through">₹{fullOriginal}</span>
      <span className="text-xs font-bold text-red-500">({Math.round(((fullOriginal - price) / fullOriginal) * 100)}% OFF)</span>
    </p>
  )
}

function CategoryGrid() {
  const categories = [
    { title: "IGNOU Solved Papers", subtitle: "All Courses", offer: "Up to 50% OFF", image: "/study-deals/notes.png" },
    { title: "IGNOU Assignments", subtitle: "All Courses", offer: "Starting ₹49", image: "/study-deals/assignment.png" },
    { title: "Exam Preparation Books", subtitle: "IGNOU & Other Exams", offer: "Up to 40% OFF", image: "/study-deals/combo.png" },
    { title: "Printed Books", subtitle: "Free Delivery", offer: "Up to 35% OFF", image: "/study-deals/books.png" },
  ]
  return (
    <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle title="You May Also Like" href="/materials" />
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-3 lg:grid-cols-4">
        {categories.map((item) => (
          <Link key={item.title} href="/materials" className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-md">
            <img src={item.image} alt="" className="mx-auto h-24 w-24 object-contain" />
            <h3 className="mt-3 text-sm font-bold text-slate-950">{item.title}</h3>
            <p className="text-xs text-slate-500">{item.subtitle}</p>
            <p className="mt-2 text-sm font-bold text-emerald-700">{item.offer}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

function SamplePreview({ materialId, coverImage }: { materialId: string; coverImage: string }) {
  return (
    <section className="mt-5 rounded-lg bg-white p-4 lg:border lg:border-slate-200 lg:shadow-sm">
      <h2 className="mb-3 text-lg font-bold text-slate-950">Sample Preview</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="aspect-[3/4] overflow-hidden rounded-md border border-slate-200 bg-slate-50 p-1 shadow-sm">
            <img src={coverImage} alt="" className="h-full w-full rounded object-cover opacity-80 grayscale" />
          </div>
        ))}
      </div>
      <Button asChild variant="outline" className="mt-4 h-11 w-full rounded-md border-blue-600 font-bold text-blue-700 hover:bg-blue-50">
        <Link href={`/materials/${materialId}/preview`}>
          <Eye className="mr-2 h-5 w-5" />
          View Full Material Page
        </Link>
      </Button>
    </section>
  )
}

function MobileInfo({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow-sm lg:hidden">
      <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      <p className="mt-1 text-sm font-semibold text-slate-700">IGNOU Shell Notes</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </section>
  )
}

function MobileAccordions({ rating, reviewCount }: { rating: string; reviewCount: number }) {
  return (
    <section className="mt-4 space-y-3 lg:hidden">
      <AccordionRow label="Table of Contents" />
      <AccordionRow label={`Reviews (${reviewCount})`} right={<span className="inline-flex items-center gap-1"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {rating}</span>} />
      <AccordionRow label="FAQs" />
    </section>
  )
}

function AccordionRow({ label, right }: { label: string; right?: ReactNode }) {
  return (
    <button type="button" className="flex h-14 w-full items-center justify-between rounded-lg bg-white px-4 text-left text-sm font-bold text-slate-950 shadow-sm">
      <span>{label}</span>
      <span className="flex items-center gap-3 text-slate-800">{right}<ChevronRight className="h-5 w-5" /></span>
    </button>
  )
}

function TrustBar() {
  const items = [
    { icon: <GraduationCap />, title: "Trusted by 50,000+", subtitle: "IGNOU Students" },
    { icon: <ShieldCheck />, title: "High Quality", subtitle: "Study Material" },
    { icon: <Truck />, title: "Fast & Secure", subtitle: "Delivery" },
    { icon: <CheckCircle />, title: "100% Satisfaction", subtitle: "Guaranteed" },
    { icon: <Headphones />, title: "24/7 Customer", subtitle: "Support" },
  ]
  return (
    <section className="mt-5 hidden rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:grid lg:grid-cols-5">
      {items.map((item) => (
        <div key={item.title} className="flex items-center justify-center gap-3">
          <span className="text-blue-700">{item.icon}</span>
          <span>
            <span className="block text-sm font-bold text-slate-950">{item.title}</span>
            <span className="block text-xs text-slate-600">{item.subtitle}</span>
          </span>
        </div>
      ))}
    </section>
  )
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-bold text-slate-950">{title}</h2>
      <Link href={href} className="text-sm font-bold text-blue-700">View All</Link>
    </div>
  )
}

function Stars({ small = false }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((item) => (
        <Star key={item} className={`${small ? "h-3 w-3" : "h-4 w-4"} fill-amber-400 text-amber-400`} />
      ))}
    </span>
  )
}

function splitCourseTitle(title: string, courseCode?: string | null) {
  if (!courseCode) return { heading: title, subheading: "" }
  const cleaned = cleanTitle(title, courseCode)
  return {
    heading: `${courseCode} ${cleaned}`.trim(),
    subheading: "IGNOU Shell Notes",
  }
}

function cleanTitle(title: string, courseCode?: string | null) {
  if (!courseCode) return title
  return title.replace(new RegExp(`^${escapeRegExp(courseCode)}\\s*[-:]?\\s*`, "i"), "").trim() || title
}

function labelForType(type?: string | null) {
  if (type === "assignment") return "Assignments"
  if (type === "paper") return "Solved Papers"
  return "Shell Notes"
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
