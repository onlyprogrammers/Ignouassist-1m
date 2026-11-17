import type { Metadata } from 'next'
import Link from 'next/link'
import { SlidingNavbar } from '@/components/sliding-navbar'
import Footer from '@/components/ui/footer'
import { blogPosts } from '@/lib/blog-data'
import { ArrowRight, BookOpen, Calendar, Clock, Tag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export const metadata: Metadata = {
  title: 'IGNOU Study Blog — Tips, Guides & Exam Strategies',
  description:
    'Read expert tips, study guides, programme overviews, and exam strategies for IGNOU students. New posts every week to help you succeed.',
  keywords: [
    'IGNOU blog',
    'IGNOU study tips',
    'IGNOU assignment guide',
    'IGNOU exam preparation',
    'IGNOU BCA guide',
    'IGNOU grade card help',
  ],
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'IGNOU Study Blog — Tips, Guides & Exam Strategies',
    description:
      'Expert tips, programme guides and exam strategies for IGNOU students.',
    type: 'website',
    url: '/blog',
  },
}

const CATEGORY_COLORS: Record<string, string> = {
  Assignments: 'bg-fuchsia-100 text-fuchsia-700',
  'Grade Card': 'bg-emerald-100 text-emerald-700',
  'Exam Prep': 'bg-amber-100 text-amber-700',
  'Programme Guide': 'bg-sky-100 text-sky-700',
  'Admission & Registration': 'bg-purple-100 text-purple-700',
}

function categoryColor(cat: string) {
  return CATEGORY_COLORS[cat] || 'bg-slate-100 text-slate-700'
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function BlogPage() {
  const [featured, ...rest] = blogPosts

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-10">
          <div className="max-w-3xl">
            <Badge className="mb-3 bg-blue-100 text-blue-700 border-0">IGNOU Study Blog</Badge>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Tips, Guides & Study Strategies
            </h1>
            <p className="text-gray-500 text-base">
              Expert-written articles to help IGNOU students score better, stay organised, and graduate on time.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href={`/blog/${featured.slug}`} className="group block">
            <div className="rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-all">
              <div className="relative h-52 md:h-72 overflow-hidden">
                <img
                  src={featured.coverImage}
                  alt={featured.title}
                  width={1200}
                  height={630}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className={`inline-block text-xs font-semibold rounded-full px-3 py-1 mb-2 ${categoryColor(featured.category)}`}>
                    {featured.category}
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold text-white leading-snug">
                    {featured.title}
                  </h2>
                </div>
              </div>
              <div className="p-5">
                <p className="text-gray-600 text-sm mb-4">{featured.excerpt}</p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(featured.publishedAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {featured.readTime}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 group-hover:gap-2 transition-all">
                    Read article <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-blue-600" />
          More Articles
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rest.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
              <article className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all h-full flex flex-col overflow-hidden">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    width={600}
                    height={400}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className={`text-[11px] font-semibold rounded-full px-2.5 py-1 ${categoryColor(post.category)}`}>
                      {post.category}
                    </span>
                  </div>
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-3 flex-1">{post.excerpt}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[11px] text-gray-400">
                      <Calendar className="h-3 w-3" />
                      {formatDate(post.publishedAt)}
                    </div>
                    <span className="text-[11px] text-gray-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {post.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-0.5 text-[10px] bg-gray-100 text-gray-500 rounded-full px-2 py-0.5">
                        <Tag className="h-2.5 w-2.5" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  )
}
