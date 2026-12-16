import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { forecastAdminApi } from './forecast.api'
import type {
  BankQuestionQuery,
  BankTopicQuery,
  CreateForecastPayload,
  ForecastAdminListQuery,
  ImportForecastPayload,
  ImportQuestionsPayload,
  ImportTopicsPayload,
  SetForecastStatusPayload,
  UpdateForecastPayload,
} from './forecast.types'

export const forecastAdminKeys = {
  all: ['admin-forecast'] as const,
  lists: () => [...forecastAdminKeys.all, 'list'] as const,
  list: (params?: ForecastAdminListQuery) =>
    [...forecastAdminKeys.lists(), params] as const,
  details: () => [...forecastAdminKeys.all, 'detail'] as const,
  detail: (id: string) => [...forecastAdminKeys.details(), id] as const,
  bankTopics: (params?: BankTopicQuery) =>
    ['admin-bank-topics', params] as const,
  bankQuestions: (params?: BankQuestionQuery) =>
    ['admin-bank-questions', params] as const,
}

export function useAdminForecastList(params?: ForecastAdminListQuery) {
  return useQuery({
    queryKey: forecastAdminKeys.list(params),
    queryFn: () => forecastAdminApi.getAll(params),
  })
}

export function useAdminForecastDetail(id: string) {
  return useQuery({
    queryKey: forecastAdminKeys.detail(id),
    queryFn: () => forecastAdminApi.getById(id),
    enabled: Boolean(id),
  })
}

export function useBankTopicsQuery(params: BankTopicQuery, enabled: boolean) {
  return useQuery({
    queryKey: forecastAdminKeys.bankTopics(params),
    queryFn: () => forecastAdminApi.getBankTopics(params),
    enabled,
  })
}

export function useBankQuestionsQuery(
  params: BankQuestionQuery,
  enabled: boolean,
) {
  return useQuery({
    queryKey: forecastAdminKeys.bankQuestions(params),
    queryFn: () => forecastAdminApi.getBankQuestions(params),
    enabled,
  })
}

export function useCreateForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateForecastPayload) => forecastAdminApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ['forecast-list'] })
    },
  })
}

export function useUpdateForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateForecastPayload }) =>
      forecastAdminApi.update(id, body),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.lists() })
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: ['forecast-list'] })
      queryClient.invalidateQueries({ queryKey: ['forecast', id] })
    },
  })
}

export function useSetForecastStatusMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string
      body: SetForecastStatusPayload
    }) => forecastAdminApi.setStatus(id, body),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.lists() })
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: ['forecast-list'] })
      queryClient.invalidateQueries({ queryKey: ['forecast', id] })
    },
  })
}

export function useDeleteForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => forecastAdminApi.remove(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.lists() })
      queryClient.removeQueries({ queryKey: forecastAdminKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: ['forecast-list'] })
    },
  })
}

export function useImportForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ImportForecastPayload) =>
      forecastAdminApi.importForecast(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: forecastAdminKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ['forecast-list'] })
    },
  })
}

export function useImportForecastTopicsMutation(forecastId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ImportTopicsPayload) =>
      forecastAdminApi.importTopics(forecastId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['forecast-topic-list'],
      })
      queryClient.invalidateQueries({
        queryKey: forecastAdminKeys.detail(forecastId),
      })
    },
  })
}

export function useImportForecastQuestionsMutation(forecastId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ImportQuestionsPayload) =>
      forecastAdminApi.importQuestions(body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['forecast-question-list'],
      })
      queryClient.invalidateQueries({
        queryKey: forecastAdminKeys.detail(forecastId),
      })
    },
  })
}
