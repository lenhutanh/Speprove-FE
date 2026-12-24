import { redirect } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import route from '@/routes'
import { hasLocale } from 'next-intl'

/** The set page shows topics and cue cards itself; links to their old pages still work. */
export function redirectToSet(
  { locale, forecastSlug }: { locale: string; forecastSlug: string },
  query: Record<string, string>,
) {
  redirect({
    href: `${route.forecast}/${forecastSlug}?${new URLSearchParams(query)}`,
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
  })
}
