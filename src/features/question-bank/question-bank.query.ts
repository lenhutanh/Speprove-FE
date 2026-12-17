import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query'
import { questionAdminApi, topicAdminApi } from './question-bank.api'
import type {
  ActivateDraftsPayload,
  CreateQuestionPayload,
  ImportQuestionsPayload,
  ImportTopicsPayload,
  QuestionListQuery,
  SetStatusPayload,
  TopicListQuery,
  TopicPayload,
  UpdateQuestionPayload,
} from './question-bank.type'

function invalidateKeys(queryClient: QueryClient, keys: readonly QueryKey[]) {
  return Promise.all(
    keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
  )
}

export const bankKeys = {
  all: ['question-bank'] as const,
  topicsAll: () => [...bankKeys.all, 'topics'] as const,
  topics: (params?: TopicListQuery) =>
    [...bankKeys.topicsAll(), params] as const,
  topic: (id: string) => [...bankKeys.topicsAll(), 'detail', id] as const,
  questionsAll: () => [...bankKeys.all, 'questions'] as const,
  question: (id: string) => [...bankKeys.questionsAll(), 'detail', id] as const,
  questions: (params?: QuestionListQuery) =>
    [...bankKeys.questionsAll(), params] as const,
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

export const useCreateTopicMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: TopicPayload) => topicAdminApi.create(body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.topicsAll()]),
  })
}

export const useImportTopicsMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: ImportTopicsPayload) => topicAdminApi.importNames(body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.topicsAll()]),
  })
}

export const useUpdateTopicMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: TopicPayload }) =>
      topicAdminApi.update(id, body),
    onSettled: () =>
      invalidateKeys(queryClient, [
        bankKeys.topicsAll(),
        bankKeys.questionsAll(),
      ]),
  })
}

export const useSetTopicStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SetStatusPayload }) =>
      topicAdminApi.setStatus(id, body),
    onSettled: () =>
      invalidateKeys(queryClient, [
        bankKeys.topicsAll(),
        bankKeys.questionsAll(),
      ]),
  })
}

export const useDeleteTopicMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => topicAdminApi.remove(id),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.topicsAll()]),
  })
}

export const useCreateQuestionMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: CreateQuestionPayload) => questionAdminApi.create(body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.questionsAll()]),
  })
}

export const useUpdateQuestionMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateQuestionPayload }) =>
      questionAdminApi.update(id, body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.questionsAll()]),
  })
}

export const useSetQuestionStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: SetStatusPayload }) =>
      questionAdminApi.setStatus(id, body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.questionsAll()]),
  })
}

export const useDeleteQuestionMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => questionAdminApi.remove(id),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.questionsAll()]),
  })
}

export const useActivateDraftsMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: ActivateDraftsPayload) =>
      questionAdminApi.activateDrafts(body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.questionsAll()]),
  })
}

export const useImportQuestionsMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: ImportQuestionsPayload) =>
      questionAdminApi.importContents(body),
    onSettled: () => invalidateKeys(queryClient, [bankKeys.questionsAll()]),
  })
}
