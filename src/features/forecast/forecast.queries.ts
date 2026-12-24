import {
  forecastKeys,
  forecastQuestionKeys,
  forecastTopicKeys,
} from '@/queries/query-keys'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { forecastAdminApi } from './forecast.api'
import type {
  CreateForecastPayload,
  ForecastAdminListQuery,
  ForecastQuestionListQuery,
  ForecastTopicListQuery,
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
  periodStatus: () => [...forecastAdminKeys.lists(), 'period-status'] as const,
  detail: (id: string) => [...forecastAdminKeys.all, 'detail', id] as const,
  topics: (params: ForecastTopicListQuery) =>
    [...forecastAdminKeys.all, 'topics', params] as const,
  topic: (id: string) => [...forecastAdminKeys.all, 'topic', id] as const,
  questions: (params: ForecastQuestionListQuery) =>
    [...forecastAdminKeys.all, 'questions', params] as const,
  question: (id: string) => [...forecastAdminKeys.all, 'question', id] as const,
}

export function useAdminForecastList(params?: ForecastAdminListQuery) {
  return useQuery({
    queryKey: forecastAdminKeys.list(params),
    queryFn: () => forecastAdminApi.getAll(params),
    placeholderData: keepPreviousData,
  })
}

export function useForecastPeriodStatusQuery(enabled = true) {
  return useQuery({
    queryKey: forecastAdminKeys.periodStatus(),
    queryFn: () => forecastAdminApi.getPeriodStatus(),
    enabled,
  })
}

export function useAdminForecastDetail(id: string) {
  return useQuery({
    queryKey: forecastAdminKeys.detail(id),
    queryFn: () => forecastAdminApi.getById(id),
    retry: false,
  })
}

export function useAdminForecastTopics(
  params: ForecastTopicListQuery,
  enabled = true,
) {
  return useQuery({
    queryKey: forecastAdminKeys.topics(params),
    queryFn: () => forecastAdminApi.getTopics(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useAdminForecastTopic(id: string) {
  return useQuery({
    queryKey: forecastAdminKeys.topic(id),
    queryFn: () => forecastAdminApi.getTopic(id),
    retry: false,
  })
}

export function useAdminForecastQuestions(
  params: ForecastQuestionListQuery,
  enabled = true,
) {
  return useQuery({
    queryKey: forecastAdminKeys.questions(params),
    queryFn: () => forecastAdminApi.getQuestions(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useAdminForecastQuestion(id: string) {
  return useQuery({
    queryKey: forecastAdminKeys.question(id),
    queryFn: () => forecastAdminApi.getQuestion(id),
    retry: false,
  })
}

/** Every change shows in the admin lists and in what a learner sees. */
function useForecastMutation<TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        [
          forecastAdminKeys.all,
          forecastKeys.all,
          forecastKeys.lists(),
          forecastTopicKeys.lists(),
          forecastQuestionKeys.lists(),
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  })
}

export const useCreateForecastMutation = () =>
  useForecastMutation((body: CreateForecastPayload) =>
    forecastAdminApi.create(body),
  )

export const useUpdateForecastMutation = () =>
  useForecastMutation(
    ({ id, body }: { id: string; body: UpdateForecastPayload }) =>
      forecastAdminApi.update(id, body),
  )

export const useSetForecastStatusMutation = () =>
  useForecastMutation(
    ({ id, body }: { id: string; body: SetForecastStatusPayload }) =>
      forecastAdminApi.setStatus(id, body),
  )

export const useDeleteForecastMutation = () =>
  useForecastMutation((id: string) => forecastAdminApi.remove(id))

export const useImportForecastMutation = () =>
  useForecastMutation((body: ImportForecastPayload) =>
    forecastAdminApi.importForecast(body),
  )

export const useImportForecastTopicsMutation = (forecastId: string) =>
  useForecastMutation((body: ImportTopicsPayload) =>
    forecastAdminApi.importTopics(forecastId, body),
  )

export const useImportForecastQuestionsMutation = () =>
  useForecastMutation((body: ImportQuestionsPayload) =>
    forecastAdminApi.importQuestions(body),
  )

export const useRemoveForecastTopicMutation = () =>
  useForecastMutation((id: string) => forecastAdminApi.removeTopic(id))

export const useRemoveForecastQuestionMutation = () =>
  useForecastMutation((id: string) => forecastAdminApi.removeQuestion(id))
