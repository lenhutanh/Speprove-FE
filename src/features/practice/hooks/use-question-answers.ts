'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { SOCKET_EVENTS } from '@/constants'
import {
  attemptKeys,
  storeAttemptStages,
  useAttemptListQuery,
} from '@/features/practice/attempt.query'
import type { AttemptUpdatedPayload } from '@/features/practice/attempt.type'
import { isBeingScored } from '@/features/practice/attempt.util'
import { useAuth } from '@/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

const POLL_WITHOUT_SOCKET_MS = 2500

/** What this learner answered to one question, newest first, kept fresh while an answer is scored. */
export function useQuestionAnswers(questionId?: string) {
  const { isAuthenticated } = useAuth()
  const { socket, isConnected } = useSocket()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!socket) return

    const refresh = (payload: AttemptUpdatedPayload) => {
      storeAttemptStages(queryClient, payload)
      if (payload.questionId !== questionId) return

      for (const queryKey of [
        attemptKeys.list({ questionId }),
        attemptKeys.detail(payload.attemptId),
        attemptKeys.practiceSummaries,
      ]) {
        void queryClient.invalidateQueries({ queryKey })
      }
    }

    socket.on(SOCKET_EVENTS.ATTEMPT_UPDATED, refresh)
    return () => {
      socket.off(SOCKET_EVENTS.ATTEMPT_UPDATED, refresh)
    }
  }, [socket, queryClient, questionId])

  const { data, isError, refetch } = useAttemptListQuery({
    enabled: Boolean(questionId) && isAuthenticated,
    params: { questionId: questionId ?? '' },
    refetchInterval: ({ state }) =>
      !isConnected && state.data?.data.some(isBeingScored)
        ? POLL_WITHOUT_SOCKET_MS
        : false,
  })

  return { answers: data?.data, isError, refetch }
}
