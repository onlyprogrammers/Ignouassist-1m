/** @type {import('next').NextConfig} */
const nextConfig = {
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
