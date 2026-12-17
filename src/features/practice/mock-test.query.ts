import mockTestApiRequest from '@/features/practice/mock-test.api'
import { CreateMockTestRequest } from '@/features/practice/mock-test.type'
import { useMutation, useQuery } from '@tanstack/react-query'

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
  options?: { refetchInterval?: number | false; enabled?: boolean },
) => {
  return useQuery({
    queryKey: mockTestKeys.detail(id),
    queryFn: () => mockTestApiRequest.getDetails(id),
    ...options,
  })
}
