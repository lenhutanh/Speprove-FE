import { PART_GROUP } from '@/constants'
import { redirect } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import route from '@/routes'
import { hasLocale } from 'next-intl'

interface PageProps {
  params: Promise<{
    locale: string
    forecastSlug: string
    categorySlug: string
  }>
}

export default async function CategoryRedirectPage({ params }: PageProps) {
  const { locale, forecastSlug, categorySlug } = await params
  const query = new URLSearchParams({
    part: PART_GROUP.PART2,
    category: categorySlug.toUpperCase(),
  })
  redirect({
    href: `${route.forecast}/${forecastSlug}?${query.toString()}`,
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
  })
}
