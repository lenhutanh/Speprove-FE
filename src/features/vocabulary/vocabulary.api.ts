import type { QuestionType } from '@/features/question-bank/question-bank.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'
import type { VocabularyStatus } from './vocabulary.constants'
import {
  AdminVocabulary,
  CreateWordPayload,
  GetVocabularyQueryType,
  ImportWordsPayload,
  ImportWordsReport,
  LinkWordsPayload,
  LinkWordsReport,
  UpdateWordPayload,
  Vocabulary,
  VocabularyCount,
  VocabularyListQuery,
  WordQuestionsQuery,
} from './vocabulary.type'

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

export const vocabularyAdminApi = {
  getAll: (params?: VocabularyListQuery) =>
    apiClient.get<ApiResponse<AdminVocabulary[]>>('/v1/vocabulary/all', {
      params,
    }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<AdminVocabulary>>('/v1/vocabulary/:id', {
      pathParams: { id },
    }),

  getCounts: (questionIds: string[]) =>
    apiClient.get<ApiResponse<VocabularyCount[]>>('/v1/vocabulary/counts', {
      params: { questionIds: questionIds.join(',') },
    }),

  getQuestions: (id: string, params?: WordQuestionsQuery) =>
    apiClient.get<ApiResponse<QuestionType[]>>('/v1/vocabulary/:id/questions', {
      pathParams: { id },
      params,
    }),

  create: (body: CreateWordPayload) =>
    apiClient.post<ApiResponse<AdminVocabulary>>('/v1/vocabulary', body),

  update: (id: string, body: UpdateWordPayload) =>
    apiClient.put<ApiResponse<AdminVocabulary>>('/v1/vocabulary/:id', body, {
      pathParams: { id },
    }),

  setStatus: (id: string, status: VocabularyStatus) =>
    apiClient.put<ApiResponse<AdminVocabulary>>(
      '/v1/vocabulary/:id/status',
      { status },
      { pathParams: { id } },
    ),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/vocabulary/:id', {
      pathParams: { id },
    }),

  link: (body: LinkWordsPayload) =>
    apiClient.post<ApiResponse<LinkWordsReport>>('/v1/vocabulary/links', body),

  unlink: (id: string, questionId: string) =>
    apiClient.delete<ApiResponse<null>>(
      '/v1/vocabulary/:id/questions/:questionId',
      { pathParams: { id, questionId } },
    ),

  importWords: (body: ImportWordsPayload) =>
    apiClient.post<ApiResponse<ImportWordsReport>>(
      '/v1/vocabulary/import',
      body,
    ),
}

export default vocabularyApiRequest
