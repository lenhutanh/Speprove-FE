import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  questionAdminApi,
  themeAdminApi,
  topicAdminApi,
} from './question-bank.api'
import type {
  ActivateDraftsPayload,
  CreateQuestionPayload,
  ImportQuestionsPayload,
  ImportTopicsPayload,
  QuestionListQuery,
  SetStatusPayload,
  ThemePayload,
  TopicListQuery,
  TopicPayload,
  UpdateQuestionPayload,
} from './question-bank.type'

export const bankKeys = {
  all: ['question-bank'] as const,
  themes: () => [...bankKeys.all, 'themes'] as const,
  topicsAll: () => [...bankKeys.all, 'topics'] as const,
  topics: (params?: TopicListQuery) =>
    [...bankKeys.topicsAll(), params] as const,
  topic: (id: string) => [...bankKeys.topicsAll(), 'detail', id] as const,
  questionsAll: () => [...bankKeys.all, 'questions'] as const,
  question: (id: string) => [...bankKeys.questionsAll(), 'detail', id] as const,
  questions: (params?: QuestionListQuery) =>
    [...bankKeys.questionsAll(), params] as const,
}

export const useThemeOverviewQuery = (enabled = true) => {
  return useQuery({
    queryKey: bankKeys.themes(),
    queryFn: () => themeAdminApi.getOverview(),
    enabled,
  })
}

export const useTopicListQuery = (params?: TopicListQuery, enabled = true) => {
  return useQuery({
    queryKey: bankKeys.topics(params),
    queryFn: () => topicAdminApi.getAll(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export const useTopicQuery = (id: string, enabled = true) => {
  return useQuery({
    queryKey: bankKeys.topic(id),
    queryFn: () => topicAdminApi.getById(id),
    enabled,
    retry: false,
  })
}

export const useQuestionQuery = (id: string, enabled = true) => {
  return useQuery({
    queryKey: bankKeys.question(id),
    queryFn: () => questionAdminApi.getById(id),
    enabled,
    retry: false,
  })
}

export const useQuestionListQuery = (
  params?: QuestionListQuery,
  enabled = true,
) => {
  return useQuery({
    queryKey: bankKeys.questions(params),
    queryFn: () => questionAdminApi.getAll(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

/** A question counts for its topic, so every change refreshes the whole bank. */
const useBankMutation = <TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: bankKeys.all }),
  })
}

export const useCreateThemeMutation = () =>
  useBankMutation((body: ThemePayload) => themeAdminApi.create(body))

export const useUpdateThemeMutation = () =>
  useBankMutation(({ id, body }: { id: string; body: ThemePayload }) =>
    themeAdminApi.update(id, body),
  )

export const useSetThemeStatusMutation = () =>
  useBankMutation(({ id, body }: { id: string; body: SetStatusPayload }) =>
    themeAdminApi.setStatus(id, body),
  )

export const useSetThemeOrderMutation = () =>
  useBankMutation((ids: string[]) => themeAdminApi.setOrder(ids))

export const useCreateTopicMutation = () =>
  useBankMutation((body: TopicPayload) => topicAdminApi.create(body))

export const useImportTopicsMutation = () =>
  useBankMutation((body: ImportTopicsPayload) =>
    topicAdminApi.importNames(body),
  )

export const useUpdateTopicMutation = () =>
  useBankMutation(({ id, body }: { id: string; body: TopicPayload }) =>
    topicAdminApi.update(id, body),
  )

export const useSetTopicStatusMutation = () =>
  useBankMutation(({ id, body }: { id: string; body: SetStatusPayload }) =>
    topicAdminApi.setStatus(id, body),
  )

export const useDeleteTopicMutation = () =>
  useBankMutation((id: string) => topicAdminApi.remove(id))

export const useCreateQuestionMutation = () =>
  useBankMutation((body: CreateQuestionPayload) =>
    questionAdminApi.create(body),
  )

export const useUpdateQuestionMutation = () =>
  useBankMutation(({ id, body }: { id: string; body: UpdateQuestionPayload }) =>
    questionAdminApi.update(id, body),
  )

export const useSetQuestionStatusMutation = () =>
  useBankMutation(({ id, body }: { id: string; body: SetStatusPayload }) =>
    questionAdminApi.setStatus(id, body),
  )

export const useDeleteQuestionMutation = () =>
  useBankMutation((id: string) => questionAdminApi.remove(id))

export const useActivateDraftsMutation = () =>
  useBankMutation((body: ActivateDraftsPayload) =>
    questionAdminApi.activateDrafts(body),
  )

export const useImportQuestionsMutation = () =>
  useBankMutation((body: ImportQuestionsPayload) =>
    questionAdminApi.importContents(body),
  )
