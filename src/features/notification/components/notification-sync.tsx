'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { SOCKET_EVENTS } from '@/constants'
import { notificationKeys } from '@/features/notification/notification.query'
import { registerDevice } from '@/features/notification/push.client'
import { useAuth } from '@/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

export default function NotificationSync() {
  const { socket } = useSocket()
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()
  const registered = useRef(false)

  useEffect(() => {
    if (!socket) return

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all })
    }

    socket.on(SOCKET_EVENTS.NOTIFICATION_NEW, refresh)
    // "reconnect", not "connect": the first load already fetches the count
    socket.io.on('reconnect', refresh)

    return () => {
      socket.off(SOCKET_EVENTS.NOTIFICATION_NEW, refresh)
      socket.io.off('reconnect', refresh)
    }
  }, [socket, queryClient])

  useEffect(() => {
    if (!isAuthenticated) {
      registered.current = false
      return
    }
    if (registered.current) return

    registered.current = true
    void registerDevice()
  }, [isAuthenticated])

  return null
}
