import envConfig from '@/config/env'
import route from '@/routes'
import type { MetadataRoute } from 'next'

const PUBLIC_PATHS = [
  route.home,
  route.forecast,
  route.mockTest,
  route.voiceRooms,
] as const

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({
    url: `${envConfig.NEXT_PUBLIC_URL}${path === route.home ? '' : path}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: path === route.home ? 1 : 0.8,
  }))
}
