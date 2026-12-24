import { VOICE_GENDER } from '@/features/voice/voice.constants'
import type { AdminVoiceListQuery } from '@/features/voice/voice.type'
import { useQueryParams } from '@/hooks'
import { useTranslations } from 'next-intl'

export const VOICE_FILTER_KEYS = ['search', 'locale', 'gender'] as const

export const useVoiceFilters = () => {
  const t = useTranslations('voice')
  const { paramsObj } = useQueryParams()

  const accents = Object.keys(
    t.raw('accents' as Parameters<typeof t.raw>[0]) as Record<string, string>,
  )
  const query: AdminVoiceListQuery = {
    search: paramsObj.search?.trim() || undefined,
    locale: accents.find((accent) => accent === paramsObj.locale),
    gender: Object.values(VOICE_GENDER).find(
      (item) => item === paramsObj.gender,
    ),
  }

  return { query, accents }
}
