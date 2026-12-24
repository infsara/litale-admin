import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Désactive cacheComponents (incompatible avec les pages admin dynamiques)
  cacheComponents: false,

  // Autorise les connexions LAN en dev (mobile sur IP locale)
  // ⚠️ Met à jour si ton IP change (DHCP) → relance ipconfig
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