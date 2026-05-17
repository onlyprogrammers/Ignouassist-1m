/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@napi-rs/canvas', 'sharp', 'pdfjs-dist'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['www.ignoustudyguide.com', 'ignoustudyguide.com'],
  // updated: force redeploy
}

export default nextConfig
