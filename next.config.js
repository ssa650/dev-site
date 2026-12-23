/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  images: {
    remotePatterns: [],
    unoptimized: true,
  },
}

module.exports = nextConfig 