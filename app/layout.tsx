import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import { Analytics } from "@vercel/analytics/next"

export const metadata: Metadata = {
  title: {
    default: 'IGNOU Study Guide',
    template: '%s | IGNOU Study Guide',
  },
  description:
    'IGNOU Study Guide helps students access IGNOU assignments, study materials, previous question papers, grade cards, and career guidance in one place.',
  generator: 'IGNOU Study Guide',
  applicationName: 'IGNOU Study Guide',
  keywords: [
    'IGNOU',
    'IGNOU assignments',
    'IGNOU study materials',
    'IGNOU question papers',
    'IGNOU grade card',
    'IGNOU career guidance',
  ],
  authors: [{ name: 'IGNOU Study Guide' }],
  openGraph: {
    title: 'IGNOU Study Guide',
    description:
      'Access IGNOU assignments, previous question papers, study notes, grade cards and career guidance in one portal.',
    type: 'website',
    siteName: 'IGNOU Study Guide',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IGNOU Study Guide',
    description:
      'Access IGNOU assignments, previous question papers, study notes, grade cards and career guidance in one portal.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
