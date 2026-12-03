import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  GetVocabSuggestionQueryType,
  VocabularySuggestionResponse,
} from '@/types'

const vocabularySuggestionApiRequest = {
  getVocabSuggestion: (params: GetVocabSuggestionQueryType) =>
    apiClient.get<ApiResponse<VocabularySuggestionResponse>>(
      '/v1/vocabulary-suggestion/approved',
      { params },
    ),
  getVocabularyAudio: (id: string, voiceId: string) =>
    apiClient.get<ApiResponse<{ audioUrl: string }>>(
      '/v1/vocabulary-suggestion/:id/audio',
      {
        pathParams: { id },
        params: { voiceId },
      },
    ),
}

export default vocabularySuggestionApiRequest
