import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: false,

  allowedDevOrigins: ['192.168.11.101'],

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