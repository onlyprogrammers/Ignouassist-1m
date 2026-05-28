import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { blogPosts, getPostBySlug, getRelatedPosts } from '@/lib/blog-data'
import { SlidingNavbar } from '@/components/sliding-navbar'
import Footer from '@/components/ui/footer'
import { ArrowLeft, ArrowRight, Calendar, Clock, ExternalLink, Tag, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      url: `/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: [{ url: post.coverImage, width: 800, height: 450, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  }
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

function renderMarkdown(content: string) {
  const lines = content.trim().split('\n')
  const elements: React.ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={key++} className="text-xl font-bold text-gray-900 mt-8 mb-3">
          {line.slice(3)}
        </h2>
      )
    } else if (line.startsWith('### ')) {
      elements.push(
        <h3 key={key++} className="text-base font-bold text-gray-800 mt-6 mb-2">
          {line.slice(4)}
        </h3>
      )
    } else if (line.startsWith('| ')) {
      const tableLines: string[] = []
      while (i < lines.length && lines[i].startsWith('|')) {
        tableLines.push(lines[i])
        i++
      }
      const headers = tableLines[0].split('|').filter(Boolean).map((s) => s.trim())
      const rows = tableLines.slice(2).map((r) => r.split('|').filter(Boolean).map((s) => s.trim()))
      elements.push(
        <div key={key++} className="overflow-x-auto my-4">
          <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-blue-50">
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} className="px-4 py-2 text-left font-semibold text-gray-700 border-b border-gray-200">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-4 py-2 text-gray-700 border-b border-gray-100">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    } else if (line.startsWith('- **')) {
      const listItems: string[] = []
      while (i < lines.length && lines[i].startsWith('- ')) {
        listItems.push(lines[i].slice(2))
        i++
      }
      elements.push(
        <ul key={key++} className="my-3 space-y-1.5">
          {listItems.map((item, li) => (
            <li key={li} className="flex gap-2 text-sm text-gray-700">
              <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-500 shrink-0" />
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ul>
      )
      continue
    } else if (line.startsWith('- ') || line.match(/^\d+\. /)) {
      const ordered = line.match(/^\d+\. /)
      const listItems: string[] = []
      while (i < lines.length && (lines[i].startsWith('- ') || lines[i].match(/^\d+\. /))) {
        const text = lines[i].replace(/^-\s|^\d+\.\s/, '')
        listItems.push(text)
        i++
      }
      const Tag = ordered ? 'ol' : 'ul'
      elements.push(
        <Tag key={key++} className={`my-3 space-y-1 ${ordered ? 'list-decimal list-inside' : ''}`}>
          {listItems.map((item, li) => (
            <li key={li} className="text-sm text-gray-700 flex gap-2">
              {!ordered && <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-500 shrink-0" />}
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </Tag>
      )
      continue
    } else if (line.trim() === '') {
      elements.push(<div key={key++} className="h-2" />)
    } else {
      elements.push(
        <p key={key++} className="text-sm text-gray-700 leading-relaxed mb-2"
          dangerouslySetInnerHTML={{ __html: inlineFormat(line) }}
        />
      )
    }

    i++
  }

  return elements
}

function inlineFormat(text: string) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-600 hover:underline">$1</a>')
    .replace(/`([^`]+)`/g, '<code class="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-800">$1</code>')
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) notFound()

  const related = getRelatedPosts(post, 3)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.publishedAt,
    author: { '@type': 'Person', name: post.author },
    publisher: {
      '@type': 'Organization',
      name: 'IGNOU Study Guide',
      url: 'https://ignoustudyguide.com',
    },
    keywords: post.tags.join(', '),
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        <article>
          <div className="mb-4 flex flex-wrap gap-2">
            <span className={`text-xs font-semibold rounded-full px-3 py-1 ${categoryColor(post.category)}`}>
              {post.category}
            </span>
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="inline-flex items-center gap-0.5 text-[11px] bg-gray-100 text-gray-500 rounded-full px-2.5 py-1">
                <Tag className="h-3 w-3" />
                {tag}
              </span>
            ))}
          </div>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 leading-snug mb-4">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
            <span className="flex items-center gap-1.5">
              <User className="h-4 w-4" />
              <strong className="text-gray-700">{post.author}</strong>
              <span className="text-xs">· {post.authorRole}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatDate(post.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {post.readTime}
            </span>
          </div>

          <div className="rounded-2xl overflow-hidden mb-8 shadow-sm">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-56 md:h-80 object-cover"
            />
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 shadow-sm prose-content">
            {renderMarkdown(post.content)}
          </div>
        </article>

        {post.relatedLinks && post.relatedLinks.length > 0 && (
          <div className="mt-8 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
              <ExternalLink className="h-4 w-4 text-blue-600" />
              <h2 className="text-sm font-bold text-gray-800">Useful Links & Resources</h2>
            </div>
            <ul className="divide-y divide-gray-100">
              {post.relatedLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target={link.url.startsWith('http') ? '_blank' : undefined}
                    rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="flex items-start gap-3 px-5 py-3.5 hover:bg-blue-50 transition-colors group"
                  >
                    <ExternalLink className="h-4 w-4 text-blue-500 mt-0.5 shrink-0 group-hover:text-blue-700" />
                    <div>
                      <p className="text-sm font-semibold text-blue-600 group-hover:text-blue-700">{link.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{link.description}</p>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Related Articles</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {related.map((rel) => (
                <Link key={rel.slug} href={`/blog/${rel.slug}`} className="group block">
                  <div className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden">
                    <div className="relative h-36 overflow-hidden">
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3">
                      <h3 className="text-xs font-bold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
                        {rel.title}
                      </h3>
                      <div className="flex items-center gap-1 text-[10px] text-gray-400">
                        <Clock className="h-3 w-3" />
                        {rel.readTime}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 rounded-xl bg-blue-600 text-white p-6 text-center">
          <h3 className="text-lg font-bold mb-2">Ready to get your IGNOU materials?</h3>
          <p className="text-sm text-blue-100 mb-4">
            Browse solved assignments, study notes and previous year papers for your programme.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/assignments" className="rounded-lg bg-white text-blue-600 font-semibold px-4 py-2 text-sm hover:bg-blue-50 transition">
              Assignments <ArrowRight className="inline h-3.5 w-3.5 ml-1" />
            </Link>
            <Link href="/notes" className="rounded-lg border border-white/50 text-white font-semibold px-4 py-2 text-sm hover:bg-white/10 transition">
              Notes
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
