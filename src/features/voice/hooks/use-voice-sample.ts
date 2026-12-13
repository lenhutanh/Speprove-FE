import { getVoiceSampleQueryOptions } from '@/features/voice/voice.query'
import { logger } from '@/lib/logger'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

export const useVoiceSample = () => {
  const t = useTranslations('voice')
  const queryClient = useQueryClient()

  return async (voiceId: string) => {
    try {
      const res = await queryClient.fetchQuery(
        getVoiceSampleQueryOptions(voiceId),
      )
      return res.data?.audioUrl
    } catch (err) {
      logger.error('Failed to get voice sample audio', err)
      toast.error(t('sample_error'))
      return undefined
    }
  }
}
