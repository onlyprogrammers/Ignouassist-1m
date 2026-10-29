import Link from "next/link"
import { Download, Eye, FileText } from "lucide-react"

export type ResourceListItem = {
  id: string
  code: string
  title: string
  subtitle?: string
  meta?: string
  badge?: string
  href: string
  downloadHref?: string
  actionLabel?: string
  onView?: () => void
  downloadFilename?: string
}

export function ResourceList({ items, emptyMessage = "No resources found." }: { items: ResourceListItem[]; emptyMessage?: string }) {
  if (items.length === 0) {
    return <p className="rounded-lg border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">{emptyMessage}</p>
  }

  return (
    <div className="max-h-[70vh] overflow-y-auto overscroll-contain rounded-lg border border-slate-200 bg-white" aria-label="Resource list">
      <div className="hidden grid-cols-[110px_minmax(0,1fr)_minmax(120px,0.7fr)_auto] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:grid">
        <span>Course</span><span>Resource</span><span>Details</span><span className="text-right">Actions</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {items.map((item) => (
          <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 transition hover:bg-blue-50/40 sm:grid-cols-[110px_minmax(0,1fr)_minmax(120px,0.7fr)_auto] sm:px-4">
            <span className="order-1 inline-flex w-fit max-w-full items-center rounded bg-blue-50 px-2 py-1 text-[10px] font-black text-blue-800 sm:order-none">{item.code || "IGNOU"}</span>
            <div className="order-3 col-span-2 min-w-0 sm:order-none sm:col-span-1">
              <Link href={item.href} className="block truncate text-sm font-bold text-slate-900 hover:text-blue-700">{item.title}</Link>
              {item.subtitle && <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{item.subtitle}</p>}
            </div>
            <div className="order-2 flex items-center justify-end gap-2 sm:order-none sm:justify-start">
              {item.badge && <span className="rounded bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">{item.badge}</span>}
              {item.meta && <span className="hidden text-xs text-slate-500 sm:inline">{item.meta}</span>}
            </div>
            <div className="order-4 col-span-2 flex gap-2 sm:order-none sm:col-span-1 sm:justify-end">
              {item.onView ? (
                <button type="button" onClick={item.onView} className="inline-flex min-h-9 items-center justify-center gap-1 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-blue-200 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                  <Eye className="h-3.5 w-3.5" /> View
                </button>
              ) : (
                <Link href={item.href} className="inline-flex min-h-9 items-center justify-center gap-1 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-blue-200 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
              )}
              {item.downloadHref ? (
                <a href={item.downloadHref} download={item.downloadFilename ?? true} className="inline-flex min-h-9 items-center justify-center gap-1 rounded-md bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
                  <Download className="h-3.5 w-3.5" />{item.actionLabel ?? "Download"}
                </a>
              ) : (
                <Link href={item.href} className="inline-flex min-h-9 items-center justify-center gap-1 rounded-md bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
                  <FileText className="h-3.5 w-3.5" />{item.actionLabel ?? "Open"}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
