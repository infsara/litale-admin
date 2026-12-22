import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Désactive cacheComponents (incompatible avec les pages admin dynamiques)
  cacheComponents: false,
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'krwmffxmmgmqtdmnbwjq.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
}

export default nextConfig