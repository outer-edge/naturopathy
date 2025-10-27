/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['vercel.blob.core.windows.net'],
  },
}

module.exports = nextConfig