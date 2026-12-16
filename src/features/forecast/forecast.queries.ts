import {
  forecastKeys,
  forecastQuestionKeys,
  forecastTopicKeys,
} from '@/queries/query-keys'
import {
  type QueryClient,
  type QueryKey,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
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

function invalidateKeys(queryClient: QueryClient, keys: readonly QueryKey[]) {
  return Promise.all(
    keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
}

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
    onSuccess: () =>
      invalidateKeys(queryClient, [
        forecastAdminKeys.lists(),
        forecastKeys.lists(),
      ]),
  })
}

export function useUpdateForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateForecastPayload }) =>
      forecastAdminApi.update(id, body),
    onSuccess: (_, { id }) =>
      invalidateKeys(queryClient, [
        forecastAdminKeys.lists(),
        forecastAdminKeys.detail(id),
        forecastKeys.lists(),
        forecastKeys.detail(id),
      ]),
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
    onSuccess: (_, { id }) =>
      invalidateKeys(queryClient, [
        forecastAdminKeys.lists(),
        forecastAdminKeys.detail(id),
        forecastKeys.lists(),
        forecastKeys.detail(id),
      ]),
  })
}

export function useDeleteForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => forecastAdminApi.remove(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: forecastAdminKeys.detail(id) })
      return invalidateKeys(queryClient, [
        forecastAdminKeys.lists(),
        forecastKeys.lists(),
      ])
    },
  })
}

export function useImportForecastMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ImportForecastPayload) =>
      forecastAdminApi.importForecast(body),
    onSuccess: () =>
      invalidateKeys(queryClient, [
        forecastAdminKeys.lists(),
        forecastKeys.lists(),
      ]),
  })
}

export function useImportForecastTopicsMutation(forecastId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ImportTopicsPayload) =>
      forecastAdminApi.importTopics(forecastId, body),
    onSuccess: () =>
      invalidateKeys(queryClient, [
        forecastTopicKeys.lists(),
        forecastAdminKeys.detail(forecastId),
      ]),
  })
}

export function useImportForecastQuestionsMutation(forecastId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: ImportQuestionsPayload) =>
      forecastAdminApi.importQuestions(body),
    onSuccess: () =>
      invalidateKeys(queryClient, [
        forecastQuestionKeys.lists(),
        forecastAdminKeys.detail(forecastId),
      ]),
  })
}
