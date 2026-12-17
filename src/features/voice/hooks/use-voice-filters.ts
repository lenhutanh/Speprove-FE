import { VOICE_GENDER } from '@/features/voice/voice.constants'
import type { AdminVoiceListQuery } from '@/features/voice/voice.type'
import { useQueryParams } from '@/hooks'
import { useTranslations } from 'next-intl'

export const ALL_FILTER = 'ALL'

export const useVoiceFilters = () => {
  const t = useTranslations('voice')
  const { paramsObj, setQueryParams } = useQueryParams()

  const accents = Object.keys(
    t.raw('accents' as Parameters<typeof t.raw>[0]) as Record<string, string>,
  )
  const search = paramsObj.search?.trim() || undefined
  const locale = accents.find((accent) => accent === paramsObj.locale)
  const gender = Object.values(VOICE_GENDER).find(
    (item) => item === paramsObj.gender,
  )

  const query: AdminVoiceListQuery = { search, locale, gender }

  const setFilter = (key: 'locale' | 'gender', value: string) =>
    setQueryParams(
      { [key]: value === ALL_FILTER ? null : value },
      { replace: true },
    )

  return {
    query,
    hasFilter: Boolean(search || locale || gender),
    accents,
    setFilter,
  }
}
