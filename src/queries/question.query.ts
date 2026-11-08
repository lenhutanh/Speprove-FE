import { questionApiRequest } from '@/api-requests'
import { queryOptions, useQuery } from '@tanstack/react-query'

export const getQuestionAudioQueryOptions = (id: string, voiceId: string) =>
  queryOptions({
    queryKey: ['question-audio', id, voiceId],
    queryFn: () => questionApiRequest.getQuestionAudio(id, voiceId),
  })

export const useGetQuestionAudioQuery = (id?: string, voiceId?: string) => {
  return useQuery({
    queryKey: ['question-audio', id, voiceId],
    queryFn: () => questionApiRequest.getQuestionAudio(id!, voiceId!),
    enabled: !!id && !!voiceId,
  })
}
