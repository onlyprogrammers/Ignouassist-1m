import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Download, ExternalLink } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getMaterialById } from "@/lib/materials"
import { getMaterialDescription, getMaterialPath } from "@/lib/seo"
import { PDFSixPagePreview } from "@/components/pdf-six-page-preview"

type PageProps = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const material = await getMaterialById(id)

  if (!material) {
    return {
      title: "Material Preview",
      robots: { index: false, follow: true },
    }
  }

  return {
    title: `${material.title} Full Preview`,
    description: getMaterialDescription(material),
    robots: { index: false, follow: true },
  }
}

export default async function MaterialPreviewPage({ params }: PageProps) {
  const { id } = await params
  const material = await getMaterialById(id)
  if (!material) notFound()

  const previewUrl = material.preview_url || material.file_url || material.thumbnail_url || "/placeholder.jpg"

  return (
    <main className="min-h-screen bg-slate-100">
      <SlidingNavbar />
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <div className="min-w-0">
            <Link href={getMaterialPath(material)} className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to details
            </Link>
            <h1 className="truncate text-lg font-black text-slate-950 md:text-2xl">{material.title}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              {material.programme && <Badge variant="outline">{material.programme}</Badge>}
              {material.course_code && <Badge variant="outline">{material.course_code}</Badge>}
              <Badge className="bg-blue-600 text-white">{material.material_type}</Badge>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Open
              </a>
            </Button>
            <Button asChild>
              <a href={`/api/materials/${material.id}/download`} target="_blank" rel="noopener noreferrer">
                <Download className="mr-2 h-4 w-4" />
                Download
              </a>
            </Button>
          </div>
        </div>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          {previewUrl.toLowerCase().includes(".pdf") ? (
            <div className="p-3 md:p-4">
              <PDFSixPagePreview url={previewUrl} title={material.title} />
            </div>
          ) : (
            <div className="flex min-h-[78vh] items-start justify-center bg-slate-950 p-3">
              <img src={previewUrl} alt={material.title} className="max-h-[78vh] max-w-full object-contain object-top" />
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
