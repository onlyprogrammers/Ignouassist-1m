/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['@napi-rs/canvas', 'sharp', 'pdfjs-dist'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ['www.ignoustudyguide.com', 'ignoustudyguide.com','10.156.235.178'],
  // updated: force redeploy
}

export default nextConfig
