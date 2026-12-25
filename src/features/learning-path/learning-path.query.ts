import learningPathApiRequest from '@/features/learning-path/learning-path.api'
import type {
  LearningPath,
  PaceOptionsParams,
  PageParams,
  SaveGoalBody,
  StartTestBody,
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
  weeks: (params: PageParams) => ['learning-path', 'week', params] as const,
  review: (params: PageParams) => ['learning-path', 'review', params] as const,
  report: (testId: string) => ['learning-path', 'report', testId] as const,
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

export const usePathWeeksQuery = (params: PageParams) => {
  return useQuery({
    queryKey: learningPathKeys.weeks(params),
    queryFn: () => learningPathApiRequest.getWeeks(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  })
}

export const useReviewListQuery = (params: PageParams) => {
  return useQuery({
    queryKey: learningPathKeys.review(params),
    queryFn: () => learningPathApiRequest.getReview(params),
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  })
}

/** A report never changes. A test that closed no stage has none: the API answers 404. */
export const useStageReportQuery = (testId: string) => {
  return useQuery({
    queryKey: learningPathKeys.report(testId),
    queryFn: () => learningPathApiRequest.getReport(testId),
    staleTime: Infinity,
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
    mutationFn: (body: StartTestBody) => learningPathApiRequest.startTest(body),
    onSettled: (_data, _error, { acceptedPoints }) => {
      if (acceptedPoints > 0) {
        void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
      }
      return queryClient.invalidateQueries({
        queryKey: learningPathKeys.mine(),
      })
    },
  })
}

/** A small change of the path. The answer of the server is the whole path. */
const usePathMutation = <T>(
  change: (input: T) => Promise<ApiResponse<LearningPath>>,
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: change,
    onSuccess: (path) =>
      queryClient.setQueryData<ApiResponse<LearningPath>>(
        learningPathKeys.mine(),
        path,
      ),
    // Another tab may have changed the path already
    onError: () =>
      queryClient.invalidateQueries({ queryKey: learningPathKeys.mine() }),
  })
}

/** Closes a review session, or skips the Mini test. */
export const useFinishSessionMutation = () =>
  usePathMutation(learningPathApiRequest.finishSession)

export const useSwapTaskMutation = () =>
  usePathMutation(learningPathApiRequest.swapTask)

export const useSaveReminderMutation = () =>
  usePathMutation(learningPathApiRequest.saveReminder)
