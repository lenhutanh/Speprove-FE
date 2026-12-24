import learningPathApiRequest from '@/features/learning-path/learning-path.api'
import type {
  HistoryParams,
  LearningPath,
  PaceOptionsParams,
  SaveGoalBody,
} from '@/features/learning-path/learning-path.type'
import { accountKeys } from '@/queries'
import type { ApiResponse } from '@/types'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export const learningPathKeys = {
  all: ['learning-path'] as const,
  mine: () => ['learning-path', 'me'] as const,
  progress: () => ['learning-path', 'progress'] as const,
  weeks: (params: HistoryParams) => ['learning-path', 'week', params] as const,
  paceOptions: (params: PaceOptionsParams) =>
    ['learning-path', 'pace-options', params] as const,
}

export const useLearningPathQuery = (options?: {
  enabled?: boolean
  refetchOnMount?: 'always'
}) => {
  return useQuery({
    queryKey: learningPathKeys.mine(),
    queryFn: () => learningPathApiRequest.getMine(),
    ...options,
  })
}

export const usePaceOptionsQuery = (
  params: PaceOptionsParams,
  enabled = true,
) => {
  return useQuery({
    queryKey: learningPathKeys.paceOptions(params),
    queryFn: () => learningPathApiRequest.getPaceOptions(params),
    enabled,
    placeholderData: keepPreviousData,
  })
}

export const useProgressQuery = () => {
  return useQuery({
    queryKey: learningPathKeys.progress(),
    queryFn: () => learningPathApiRequest.getProgress(),
    refetchOnMount: 'always',
  })
}

export const usePathWeeksQuery = (params: HistoryParams) => {
  return useQuery({
    queryKey: learningPathKeys.weeks(params),
    queryFn: () => learningPathApiRequest.getWeeks(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  })
}

export const useSaveGoalMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: SaveGoalBody) => learningPathApiRequest.saveGoal(body),
    onSuccess: (path) => {
      queryClient.setQueryData<ApiResponse<LearningPath>>(
        learningPathKeys.mine(),
        path,
      )
      return queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
    },
  })
}

export const useStartLevelTestMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => learningPathApiRequest.startTest(),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: learningPathKeys.mine() }),
  })
}

export const useCompleteTaskMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (taskId: string) => learningPathApiRequest.completeTask(taskId),
    onSuccess: (path) =>
      queryClient.setQueryData<ApiResponse<LearningPath>>(
        learningPathKeys.mine(),
        path,
      ),
  })
}
