'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { SOCKET_EVENTS } from '@/constants'
import { learningPathKeys } from '@/features/learning-path/learning-path.query'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

const SCORING_EVENTS = [
  SOCKET_EVENTS.ATTEMPT_UPDATED,
  SOCKET_EVENTS.MOCK_TEST_UPDATED,
]

export default function LearningPathSync() {
  const { socket } = useSocket()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!socket) return

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: learningPathKeys.mine() })
    }

    SCORING_EVENTS.forEach((event) => socket.on(event, refresh))
    socket.io.on('reconnect', refresh)

    return () => {
      SCORING_EVENTS.forEach((event) => socket.off(event, refresh))
      socket.io.off('reconnect', refresh)
    }
  }, [socket, queryClient])

  return null
}
