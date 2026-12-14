import { queryOptions, useQuery } from '@tanstack/react-query'
import vocabularyApiRequest from './vocabulary.api'
import {
  VOCABULARY_DEFAULT_LIMIT,
  VocabularyLevel,
} from './vocabulary.constants'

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
