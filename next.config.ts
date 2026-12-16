import envConfig from '@/config/env'
import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin({
  experimental: {
    createMessagesDeclaration: './src/messages/vi.json',
  },
})

const isDev = process.env.NODE_ENV !== 'production'
const apiOrigin = new URL(envConfig.NEXT_PUBLIC_API_ENDPOINT_URL).origin
const backendUrl = new URL(envConfig.NEXT_PUBLIC_BACKEND_API_URL)
const backendOrigin = backendUrl.origin
const backendWsOrigin = `${backendUrl.protocol === 'https:' ? 'wss:' : 'ws:'}//${backendUrl.host}`

const connectSources = [
  "'self'",
  apiOrigin,
  backendOrigin,
  backendWsOrigin,
  'https:',
  'wss:',
  ...(isDev ? ['ws:'] : []),
]
  .filter((value, index, array) => array.indexOf(value) === index)
  .join(' ')

const cspReportOnly = [
  "default-src 'self'",
  isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  `connect-src ${connectSources}`,
  "font-src 'self' data: https:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), geolocation=(), microphone=(self)',
  },
  {
    key: 'Content-Security-Policy-Report-Only',
    value: cspReportOnly,
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      ...(isDev ? [{ protocol: 'http' as const, hostname: 'localhost' }] : []),
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${envConfig.NEXT_PUBLIC_BACKEND_API_URL}/api/:path*`,
      },
    ]
  },
}

export default withNextIntl(nextConfig)
