'use client'

import envConfig from '@/config/env'
import {
  HTTP_STATUS,
  SESSION_REVOKED_TEXT,
  SOCKET_AUTH_EVENTS,
} from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import { clearAuthCookies } from '@/lib/api-client'
import { isApiError } from '@/lib/api-error'
import { logger } from '@/lib/logger'
import { useGenerateSocketTicketMutation } from '@/queries'
import route from '@/routes'
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { io, Socket } from 'socket.io-client'
import { toast } from 'sonner'

const SOCKET_RECONNECTION_DELAY_MS = 1_000
const SOCKET_RECONNECTION_DELAY_MAX_MS = 15_000
const SOCKET_RECONNECTION_ATTEMPTS = 10

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
})

export const useSocket = () => useContext(SocketContext)

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  const { isAuthenticated, clearSession } = useAuth()
  const navigate = useNavigate(false)
  const { mutateAsync: getSocketTicket } = useGenerateSocketTicketMutation()
  const onSessionRevokedRef = useRef<(reason?: string) => Promise<void>>(
    async () => {},
  )

  useEffect(() => {
    onSessionRevokedRef.current = async (reason = '') => {
      await clearAuthCookies()
      clearSession()
      toast.error(
        SESSION_REVOKED_TEXT[reason] ??
          'Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.',
      )
      navigate(route.login, { replace: true })
    }
  }, [clearSession, navigate])

  useEffect(() => {
    if (!isAuthenticated) {
      return
    }

    let active = true

    const socketInstance = io(envConfig.NEXT_PUBLIC_BACKEND_API_URL, {
      auth: (cb) => {
        getSocketTicket()
          .then((res) => cb({ ticket: res.data.ticket }))
          .catch((error: unknown) => {
            if (
              isApiError(error) &&
              error.status === HTTP_STATUS.UNAUTHORIZED
            ) {
              socketInstance.disconnect()
            }
            cb({})
          })
      },
      transports: ['websocket'],
      reconnectionDelay: SOCKET_RECONNECTION_DELAY_MS,
      reconnectionDelayMax: SOCKET_RECONNECTION_DELAY_MAX_MS,
      reconnectionAttempts: SOCKET_RECONNECTION_ATTEMPTS,
    })

    socketInstance.on('connect', () => {
      if (active) setIsConnected(true)
    })

    socketInstance.on('connect_error', (error) => {
      logger.error('Socket connection error:', error.message)
    })

    socketInstance.on('disconnect', () => {
      if (active) setIsConnected(false)
    })

    socketInstance.on(
      SOCKET_AUTH_EVENTS.SESSION_REVOKED,
      (event?: { reason?: string }) => {
        if (!active) return
        active = false
        setIsConnected(false)
        socketInstance.disconnect()
        void onSessionRevokedRef.current(event?.reason)
      },
    )

    queueMicrotask(() => {
      if (active) setSocket(socketInstance)
    })

    return () => {
      active = false
      socketInstance.disconnect()
    }
  }, [isAuthenticated, getSocketTicket])

  const value = useMemo(
    () => ({
      socket: isAuthenticated ? socket : null,
      isConnected: isAuthenticated ? isConnected : false,
    }),
    [isAuthenticated, socket, isConnected],
  )

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  )
}
