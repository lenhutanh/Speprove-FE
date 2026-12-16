import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'
import { GetVocabularyQueryType, Vocabulary } from './vocabulary.type'

const vocabularyApiRequest = {
  getList: (params: GetVocabularyQueryType) =>
    apiClient.get<ApiResponse<Vocabulary[]>>('/v1/vocabulary', { params }),
  getAudio: (id: string, voiceId: string) =>
    apiClient.get<ApiResponse<{ audioUrl: string }>>(
      '/v1/vocabulary/:id/audio',
      {
        pathParams: { id },
        params: { voiceId },
      },
    ),
}

export default vocabularyApiRequest
