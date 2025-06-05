/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Configuration pour permettre l'accès depuis le réseau local
  experimental: {
    allowedDevOrigins: ['http://localhost', 'http://0.0.0.0', 'http://172.21.32.1'],
  },
}

export default nextConfig
