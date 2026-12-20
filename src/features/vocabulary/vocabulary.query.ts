import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import vocabularyApiRequest, { vocabularyAdminApi } from './vocabulary.api'
import {
  VOCABULARY_DEFAULT_LIMIT,
  type VocabularyLevel,
  type VocabularyStatus,
} from './vocabulary.constants'
import type {
  CreateWordPayload,
  ImportWordsPayload,
  LinkWordsPayload,
  UpdateWordPayload,
  VocabularyListQuery,
  WordQuestionsQuery,
} from './vocabulary.type'

export const vocabularyKeys = {
  all: ['vocabulary'] as const,
  list: (questionId: string, level?: VocabularyLevel, limit?: number) =>
    ['vocabulary', questionId, level, limit] as const,
  audio: (id: string, voiceId: string) =>
    ['vocabulary-audio', id, voiceId] as const,
}

export const useGetVocabularyQuery = (
  questionId: string,
  level?: VocabularyLevel,
  limit = VOCABULARY_DEFAULT_LIMIT,
) => {
  return useQuery({
    queryKey: vocabularyKeys.list(questionId, level, limit),
    queryFn: () =>
      vocabularyApiRequest.getList({
        questionId,
        level,
        limit,
      }),
    enabled: !!questionId,
  })
}

export const getVocabularyAudioQueryOptions = (id: string, voiceId: string) =>
  queryOptions({
    queryKey: vocabularyKeys.audio(id, voiceId),
    queryFn: () => vocabularyApiRequest.getAudio(id, voiceId),
  })

export const vocabularyAdminKeys = {
  all: ['vocabulary', 'admin'] as const,
  list: (params?: VocabularyListQuery) =>
    [...vocabularyAdminKeys.all, 'list', params] as const,
  detail: (id: string) => [...vocabularyAdminKeys.all, 'detail', id] as const,
  counts: (questionIds: string[]) =>
    [...vocabularyAdminKeys.all, 'counts', questionIds] as const,
  questions: (id: string, params?: WordQuestionsQuery) =>
    [...vocabularyAdminKeys.all, 'questions', id, params] as const,
}

export const useVocabularyListQuery = (
  params?: VocabularyListQuery,
  enabled = true,
) =>
  useQuery({
    queryKey: vocabularyAdminKeys.list(params),
    queryFn: () => vocabularyAdminApi.getAll(params),
    placeholderData: keepPreviousData,
    enabled,
  })

export const useVocabularyDetailQuery = (id: string) =>
  useQuery({
    queryKey: vocabularyAdminKeys.detail(id),
    queryFn: () => vocabularyAdminApi.getById(id),
    retry: false,
  })

export const useVocabularyCountsQuery = (
  questionIds: string[],
  enabled = true,
) =>
  useQuery({
    queryKey: vocabularyAdminKeys.counts(questionIds),
    queryFn: () => vocabularyAdminApi.getCounts(questionIds),
    enabled: enabled && questionIds.length > 0,
  })

export const useWordQuestionsQuery = (
  id: string,
  params?: WordQuestionsQuery,
) =>
  useQuery({
    queryKey: vocabularyAdminKeys.questions(id, params),
    queryFn: () => vocabularyAdminApi.getQuestions(id, params),
    placeholderData: keepPreviousData,
  })

const useVocabularyMutation = <TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: vocabularyKeys.all }),
  })
}

export const useCreateWordMutation = () =>
  useVocabularyMutation((body: CreateWordPayload) =>
    vocabularyAdminApi.create(body),
  )

export const useUpdateWordMutation = () =>
  useVocabularyMutation(
    ({ id, body }: { id: string; body: UpdateWordPayload }) =>
      vocabularyAdminApi.update(id, body),
  )

export const useSetWordStatusMutation = () =>
  useVocabularyMutation(
    ({ id, status }: { id: string; status: VocabularyStatus }) =>
      vocabularyAdminApi.setStatus(id, status),
  )

export const useDeleteWordMutation = () =>
  useVocabularyMutation((id: string) => vocabularyAdminApi.remove(id))

export const useLinkWordsMutation = () =>
  useVocabularyMutation((body: LinkWordsPayload) =>
    vocabularyAdminApi.link(body),
  )

export const useUnlinkWordMutation = () =>
  useVocabularyMutation(
    ({ id, questionId }: { id: string; questionId: string }) =>
      vocabularyAdminApi.unlink(id, questionId),
  )

export const useImportWordsMutation = () =>
  useVocabularyMutation((body: ImportWordsPayload) =>
    vocabularyAdminApi.importWords(body),
  )
