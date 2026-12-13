import voiceApiRequest from '@/features/voice/voice.api'
import { useQuery } from '@tanstack/react-query'

export const voiceKeys = {
  all: ['voice'] as const,
  default: () => ['voice', 'default'] as const,
  list: () => ['voice', 'list'] as const,
  sample: (id: string) => ['voice', 'sample', id] as const,
}

export const useDefaultVoiceQuery = (enabled = true) => {
  return useQuery({
    queryKey: voiceKeys.default(),
    queryFn: () => voiceApiRequest.getDefault(),
    enabled,
  })
}

export const useVoiceListQuery = () => {
  return useQuery({
    queryKey: voiceKeys.list(),
    queryFn: () => voiceApiRequest.getList(),
  })
}

export const getVoiceSampleQueryOptions = (id: string) => ({
  queryKey: voiceKeys.sample(id),
  queryFn: () => voiceApiRequest.getSampleAudio(id),
  staleTime: 5 * 60_000,
})
