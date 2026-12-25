import { apiClient } from '@/lib/api-client'
import type { ApiResponse } from '@/types'
import type {
  ActivateDraftsPayload,
  ActivateDraftsReport,
  CreateQuestionPayload,
  ImportQuestionsPayload,
  ImportQuestionsReport,
  ImportTopicsPayload,
  QuestionListQuery,
  QuestionType,
  SetStatusPayload,
  ThemeOverview,
  ThemePayload,
  TopicListQuery,
  TopicPayload,
  TopicType,
  UpdateQuestionPayload,
} from './question-bank.type'

export const themeAdminApi = {
  getOverview: () => apiClient.get<ApiResponse<ThemeOverview>>('/v1/theme'),

  create: (body: ThemePayload) =>
    apiClient.post<ApiResponse<unknown>>('/v1/theme', body),

  update: (id: string, body: ThemePayload) =>
    apiClient.put<ApiResponse<unknown>>('/v1/theme/:id', body, {
      pathParams: { id },
    }),

  setStatus: (id: string, body: SetStatusPayload) =>
    apiClient.put<ApiResponse<unknown>>('/v1/theme/:id/status', body, {
      pathParams: { id },
    }),

  setOrder: (ids: string[]) =>
    apiClient.put<ApiResponse<null>>('/v1/theme/order', { ids }),
}

export const topicAdminApi = {
  getAll: (params?: TopicListQuery) =>
    apiClient.get<ApiResponse<TopicType[]>>('/v1/topic', { params }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<TopicType>>('/v1/topic/:id', {
      pathParams: { id },
    }),

  create: (body: TopicPayload) =>
    apiClient.post<ApiResponse<TopicType>>('/v1/topic', body),

  importNames: (body: ImportTopicsPayload) =>
    apiClient.post<ApiResponse<ImportQuestionsReport>>(
      '/v1/topic/import',
      body,
    ),

  update: (id: string, body: TopicPayload) =>
    apiClient.put<ApiResponse<TopicType>>('/v1/topic/:id', body, {
      pathParams: { id },
    }),

  setStatus: (id: string, body: SetStatusPayload) =>
    apiClient.put<ApiResponse<TopicType>>('/v1/topic/:id/status', body, {
      pathParams: { id },
    }),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/topic/:id', {
      pathParams: { id },
    }),
}

export const questionAdminApi = {
  getAll: (params?: QuestionListQuery) =>
    apiClient.get<ApiResponse<QuestionType[]>>('/v1/question', { params }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<QuestionType>>('/v1/question/:id', {
      pathParams: { id },
    }),

  create: (body: CreateQuestionPayload) =>
    apiClient.post<ApiResponse<QuestionType>>('/v1/question', body),

  update: (id: string, body: UpdateQuestionPayload) =>
    apiClient.put<ApiResponse<QuestionType>>('/v1/question/:id', body, {
      pathParams: { id },
    }),

  setStatus: (id: string, body: SetStatusPayload) =>
    apiClient.put<ApiResponse<QuestionType>>('/v1/question/:id/status', body, {
      pathParams: { id },
    }),

  remove: (id: string) =>
    apiClient.delete<ApiResponse<null>>('/v1/question/:id', {
      pathParams: { id },
    }),

  activateDrafts: (body: ActivateDraftsPayload) =>
    apiClient.put<ApiResponse<ActivateDraftsReport>>(
      '/v1/question/activate-drafts',
      body,
    ),

  importContents: (body: ImportQuestionsPayload) =>
    apiClient.post<ApiResponse<ImportQuestionsReport>>(
      '/v1/question/import',
      body,
    ),
}
