import { ErrorCodes } from '@/constants'
import attemptApiRequest from '@/features/practice/attempt.api'
import {
  AttemptListItem,
  AttemptQueryType,
  AttemptUpdatedPayload,
  CreateAttemptBodyType,
  GetLeaderboardQueryType,
  GetWordAudioQueryType,
  StageView,
} from '@/features/practice/attempt.type'
import { useAuth } from '@/hooks'
import { isApiError } from '@/lib/api-error'
import { ApiResponse } from '@/types'
import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export const attemptKeys = {
  all: ['attempt-list'] as const,
  list: (params?: unknown) => ['attempt-list', params] as const,
  detail: (id: string) => ['attempt', id] as const,
  leaderboards: ['leaderboard'] as const,
  leaderboard: (params?: unknown) => ['leaderboard', params] as const,
  practiceSummaries: ['practice-summary'] as const,
  practiceSummary: (forecastId?: string) =>
    ['practice-summary', forecastId] as const,
  stages: (id: string) => ['attempt-stages', id] as const,
}

export const useCreateAttemptMutation = () => {
  return useMutation({
    mutationKey: ['create-attempt'],
    mutationFn: ({
      body,
      idempotencyKey,
    }: {
      body: CreateAttemptBodyType
      idempotencyKey: string
    }) => attemptApiRequest.create(body, idempotencyKey),
  })
}

export const useAttemptQuery = (
  id: string,
  options?: { refetchInterval?: number | false; enabled?: boolean },
) => {
  return useQuery({
    queryKey: attemptKeys.detail(id),
    queryFn: () => attemptApiRequest.getDetails(id),
    ...options,
  })
}

export const useAttemptListQuery = ({
  enabled = false,
  params,
  refetchInterval,
}: {
  enabled: boolean
  params: AttemptQueryType
  refetchInterval?:
    | number
    | false
    | ((query: {
        state: { data?: ApiResponse<AttemptListItem[]> }
      }) => number | false)
}) => {
  return useQuery({
    queryKey: attemptKeys.list(params),
    queryFn: () => attemptApiRequest.getList(params),
    enabled,
    refetchInterval,
  })
}

export const useToggleShareMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['toggle-share'],
    mutationFn: ({ id, isPublic }: { id: string; isPublic: boolean }) =>
      attemptApiRequest.toggleShare(id, isPublic),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: attemptKeys.all })
      void queryClient.invalidateQueries({ queryKey: attemptKeys.leaderboards })
    },
  })
}

export const useLeaderboardQuery = ({
  enabled,
  params,
}: {
  enabled: boolean
  params: GetLeaderboardQueryType
}) => {
  return useQuery({
    queryKey: attemptKeys.leaderboard(params),
    queryFn: () => attemptApiRequest.getLeaderBoard(params),
    enabled,
    retry: (count, error) =>
      !(isApiError(error) && error.errorCode === ErrorCodes.NOT_FOUND) &&
      count < 2,
  })
}

export const usePracticeSummaryQuery = (forecastId?: string) => {
  const { isAuthenticated } = useAuth()

  return useQuery({
    queryKey: attemptKeys.practiceSummary(forecastId),
    queryFn: () => attemptApiRequest.getPracticeSummary(forecastId!),
    enabled: isAuthenticated && !!forecastId,
  })
}

export const useGetWordAudioQuery = ({
  enabled,
  id,
  params,
}: {
  enabled: boolean
  id: string
  params: GetWordAudioQueryType
}) => {
  return useQuery({
    queryKey: ['attempt-word-audio', id, params],
    queryFn: () => attemptApiRequest.getWordAudio(id, params),
    enabled,
  })
}

export const useAttemptStages = (id: string): StageView[] | undefined => {
  return useQuery<StageView[]>({
    queryKey: attemptKeys.stages(id),
    queryFn: skipToken,
    staleTime: Infinity,
  }).data
}

export const storeAttemptStages = (
  queryClient: ReturnType<typeof useQueryClient>,
  payload: AttemptUpdatedPayload,
) => {
  if (payload.stages) {
    queryClient.setQueryData(
      attemptKeys.stages(payload.attemptId),
      payload.stages,
    )
  }
}
