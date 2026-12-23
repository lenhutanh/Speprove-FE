import {
  CreateMockTestRequest,
  CurrentQuestionResponse,
  MockTestResponseDto,
  SaveNoteBody,
} from '@/features/practice/mock-test.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const mockTestApiRequest = {
  create: (body: CreateMockTestRequest) =>
    apiClient.post<ApiResponse<MockTestResponseDto>>('/v1/mock-test', body),
  getCurrentQuestion: (id: string) =>
    apiClient.get<ApiResponse<CurrentQuestionResponse>>(
      '/v1/mock-test/:id/current-question',
      { pathParams: { id } },
    ),
  saveNote: (id: string, body: SaveNoteBody) =>
    apiClient.put<ApiResponse<null>>('/v1/mock-test/:id/note', body, {
      pathParams: { id },
    }),
  getList: () =>
    apiClient.get<ApiResponse<MockTestResponseDto[]>>('/v1/mock-test'),
  getDetails: (id: string) =>
    apiClient.get<ApiResponse<MockTestResponseDto>>('/v1/mock-test/:id', {
      pathParams: { id },
    }),
}

export default mockTestApiRequest
