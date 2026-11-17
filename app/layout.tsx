import type { Metadata } from 'next'
import './globals.css'
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from 'react'
import { TopLoadingBar } from '@/components/top-loading-bar'
import { AuthProvider } from '@/components/auth-provider'
import { PageAnalytics } from '@/components/page-analytics'
import { siteUrl } from '@/lib/seo'
import { Toaster } from '@/components/ui/toaster'
import { AppToastProvider } from '@/components/app-toast'
import JoinGroupsPopup from '@/components/join-groups-popup'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'IGNOU Study Guide – Assignments, Notes & Grade Cards',
    template: '%s | IGNOU Study Guide',
  },
  description:
    'Find IGNOU assignments, study notes, question papers, grade card help, exam resources, and academic services for your programme.',
  generator: 'IGNOU Study Guide',
  applicationName: 'IGNOU Study Guide',
  keywords: [
    'IGNOU',
    'IGNOU assignments',
    'IGNOU solved assignments',
    'IGNOU study materials',
    'IGNOU notes',
    'IGNOU books',
    'IGNOU question papers',
    'IGNOU previous year question papers',
    'IGNOU term end exam papers',
    'IGNOU grade card',
    'IGNOU assignment status',
    'IGNOU hall ticket 2026',
    'IGNOU date sheet 2026',
    'IGNOU admission status',
    'IGNOU result 2026',
    'IGNOU assignment submission last date',
    'IGNOU exam form',
    'IGNOU study material PDF download',
    'IGNOU BCA solved assignment 2026',
    'IGNOU BAG assignment 2026',
    'IGNOU MBA assignment 2026',
    'IGNOU previous year question paper PDF',
    'IGNOU career guidance',
    'IGNOU BCA assignments',
    'IGNOU BA solved assignments',
    'IGNOU MCA notes',
    'IGNOU study guide',
    'IGNOU help',
    'IGNOU online',
    'indira gandhi national open university',
    'IGNOU exam preparation',
    'IGNOU synopsis help',
  ],
  authors: [{ name: 'IGNOU Study Guide', url: siteUrl }],
  openGraph: {
    title: 'IGNOU Study Guide – Assignments, Notes & Grade Cards',
    description:
      'Access IGNOU solved assignments, previous year question papers, study notes, grade cards, and career guidance — all in one portal. Trusted by 50,000+ students.',
    type: 'website',
    siteName: 'IGNOU Study Guide',
    locale: 'en_IN',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'IGNOU Study Guide' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IGNOU Study Guide – Assignments, Notes & Grade Cards',
    description:
      'Access IGNOU solved assignments, study notes, grade cards, and career guidance in one portal. Trusted by 50,000+ students.',
    images: ['/twitter-image'],
    site: '@ignoustudyguide',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || '',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a href="#main-content" className="sr-only z-[100] rounded-md bg-white px-4 py-3 text-blue-800 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to main content
        </a>
        <Suspense fallback={null}>
          <TopLoadingBar />
        </Suspense>
        <AuthProvider>
          <PageAnalytics />
          <div id="main-content" tabIndex={-1}>{children}</div>
          <Toaster />
          <AppToastProvider />
          <JoinGroupsPopup />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
