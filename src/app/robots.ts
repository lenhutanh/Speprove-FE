import envConfig from '@/config/env'
import route from '@/routes'
import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [route.home, route.forecast, route.mockTest, route.voiceRooms],
        disallow: [
          route.account,
          route.payment,
          route.login,
          route.register,
          route.forgotPassword,
          route.verifyOtp,
          route.resetPassword,
          route.authCallback,
          '/api/',
        ],
      },
    ],
    sitemap: `${envConfig.NEXT_PUBLIC_URL}/sitemap.xml`,
  }
}
