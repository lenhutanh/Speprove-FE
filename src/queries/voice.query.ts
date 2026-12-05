import { voiceApiRequest } from '@/api-requests'
import { voiceKeys } from '@/queries/query-keys'
import { useQuery } from '@tanstack/react-query'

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
    enabled: true,
  })
}
