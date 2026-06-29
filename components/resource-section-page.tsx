import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Footer from "@/components/ui/footer"
import { SlidingNavbar } from "@/components/sliding-navbar"
import type { ResourceItem, SectionStatus } from "@/lib/resource-sections"

type ResourceSectionPageProps = {
  title: string
  description: string
  icon: LucideIcon
  badge?: string
  status?: SectionStatus
  features?: string[]
  relatedLinks?: { label: string; href: string }[]
  children?: React.ReactNode
  hubItems?: ResourceItem[]
  officialLink?: { label: string; href: string }
}

function StatusBadge({ status }: { status: SectionStatus }) {
  if (status === "live") {
    return (
      <Badge className="bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
        <CheckCircle2 className="mr-1 h-3 w-3" />
        Live
      </Badge>
    )
  }
  if (status === "beta") {
    return (
      <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-50">
        <Sparkles className="mr-1 h-3 w-3" />
        Beta — improving weekly
      </Badge>
    )
  }
  return (
    <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-100">
      <Clock className="mr-1 h-3 w-3" />
      Coming soon
    </Badge>
  )
}

export function ResourceSectionPage({
  title,
  description,
  icon: Icon,
  badge,
  status = "beta",
  features = [],
  relatedLinks = [],
  children,
  hubItems = [],
  officialLink,
}: ResourceSectionPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <SlidingNavbar />

      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-8 lg:py-12">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2">
              <Icon className="h-5 w-5" />
              <span className="text-sm font-medium">{badge ?? "IGNOU Resource"}</span>
            </div>
            <h1 className="text-2xl font-bold lg:text-4xl">{title}</h1>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-blue-100 lg:text-lg">{description}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <StatusBadge status={status} />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 lg:py-12">
        {features.length > 0 && (
          <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                {feature}
              </div>
            ))}
          </div>
        )}

        {children}

        {hubItems.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {hubItems.map((item) => (
              <Card key={item.id} className="border-0 shadow-md transition hover:shadow-lg">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                      <item.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={item.href}>
                      Open
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {(relatedLinks.length > 0 || officialLink) && (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Related resources</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {relatedLinks.map((link) => (
                <Button key={link.href} asChild variant="outline" size="sm">
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ))}
              {officialLink && (
                <Button asChild variant="secondary" size="sm">
                  <a href={officialLink.href} target="_blank" rel="noopener noreferrer">
                    {officialLink.label}
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

export function ResourceHubGrid({
  title,
  subtitle,
  categories,
}: {
  title: string
  subtitle: string
  categories: { title: string; description: string; href: string; icon: LucideIcon; badge?: string }[]
}) {
  return (
    <section className="py-8 px-4 bg-white">
      <div className="container mx-auto">
        <div className="text-center mb-8">
          <Badge className="mb-2 bg-blue-100 text-blue-700">Complete Resource Hub</Badge>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900">{title}</h2>
          <p className="mt-2 text-gray-600 max-w-2xl mx-auto">{subtitle}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="group rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 group-hover:bg-blue-100 transition">
                <cat.icon className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="mt-3 font-semibold text-sm md:text-base text-gray-900 group-hover:text-blue-600">
                {cat.title}
              </h3>
              <p className="mt-1 text-xs text-gray-500 line-clamp-2">{cat.description}</p>
              {cat.badge && (
                <Badge variant="secondary" className="mt-2 text-[10px]">
                  {cat.badge}
                </Badge>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ComingSoonNotice({ message }: { message?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-6 text-center">
      <Sparkles className="mx-auto h-8 w-8 text-blue-600" />
      <p className="mt-3 font-medium text-slate-800">We&apos;re building this section</p>
      <p className="mt-1 text-sm text-slate-600">
        {message ??
          "This page is live as a placeholder. Content and tools will be added and improved every week."}
      </p>
    </div>
  )
}
