import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control',  value: 'on' },
  { key: 'X-Frame-Options',         value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options',  value: 'nosniff' },
  { key: 'X-XSS-Protection',        value: '1; mode=block' },
  { key: 'Referrer-Policy',         value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  // Strict-Transport-Security: enforce HTTPS in production
  ...(!isDev
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
]

const nextConfig: NextConfig = {
  // ── Images ──────────────────────────────────────────────────────────────
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/**',
      },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7 days
  },

  // ── Build ────────────────────────────────────────────────────────────────
  compress: true,
  poweredByHeader: false, // don't reveal Next.js version
  reactStrictMode: true,

  // ── Experimental ────────────────────────────────────────────────────────
  experimental: {
    serverActions: {
      // Allow any origin in production (Vercel sets the correct host header)
      // Only lock to localhost in dev
      allowedOrigins: isDev ? ['localhost:3000'] : [],
    },
  },

  // ── Security headers on every route ─────────────────────────────────────
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
