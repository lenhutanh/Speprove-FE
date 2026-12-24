import mockTestApiRequest from '@/features/practice/mock-test.api'
import { MOCK_TEST_STATUS } from '@/features/practice/mock-test.constants'
import {
  CreateMockTestRequest,
  SaveNoteBody,
} from '@/features/practice/mock-test.type'
import { useMutation, useQuery } from '@tanstack/react-query'

const SCORING_POLL_MS = 3000

export const mockTestKeys = {
  all: ['mock-test'] as const,
  list: (params?: unknown) => ['mock-test', 'list', params] as const,
  detail: (id: string) => ['mock-test', id] as const,
  currentQuestion: (id: string) =>
    ['mock-test', 'current-question', id] as const,
}

export const useCreateMockTestMutation = () => {
  return useMutation({
    mutationKey: ['create-mock-test'],
    mutationFn: (body: CreateMockTestRequest) =>
      mockTestApiRequest.create(body),
  })
}

export const useGetCurrentQuestionQuery = (
  id: string,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: mockTestKeys.currentQuestion(id),
    queryFn: () => mockTestApiRequest.getCurrentQuestion(id),
    ...options,
    // A question runs from its first word to its answer; nothing may replace it on the way
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

export const useSaveNoteMutation = (id: string) => {
  return useMutation({
    mutationFn: (body: SaveNoteBody) => mockTestApiRequest.saveNote(id, body),
    // One after the other, so the last text is the one that stays
    scope: { id: `mock-test-note-${id}` },
    retry: 2,
  })
}

export const useMockTestListQuery = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: mockTestKeys.list(),
    queryFn: () => mockTestApiRequest.getList(),
    ...options,
  })
}

export const useMockTestQuery = (
  id: string,
  options?: { refetchOnMount?: 'always' },
) => {
  return useQuery({
    queryKey: mockTestKeys.detail(id),
    queryFn: () => mockTestApiRequest.getDetails(id),
    refetchInterval: ({ state }) =>
      state.data?.data.status === MOCK_TEST_STATUS.PROCESSING
        ? SCORING_POLL_MS
        : false,
    ...options,
  })
}
