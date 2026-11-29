'use client'

import envConfig from '@/envConfig'
import { useAuth } from '@/hooks'
import { logger } from '@/lib/logger'
import { useGenerateSocketTicketMutation } from '@/queries'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { io, Socket } from 'socket.io-client'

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

  const { isAuthenticated } = useAuth()
  const { mutateAsync: getSocketTicket } = useGenerateSocketTicketMutation()

  useEffect(() => {
    if (!isAuthenticated) {
      return
    }

    let active = true

    const socketInstance = io(envConfig.NEXT_PUBLIC_BACKEND_API_URL, {
      auth: (cb) => {
        getSocketTicket()
          .then((res) => cb({ ticket: res.data.ticket }))
          .catch(() => cb({}))
      },
      transports: ['websocket'],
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

    queueMicrotask(() => {
      if (active) setSocket(socketInstance)
    })

    return () => {
      active = false
      socketInstance.disconnect()
    }
  }, [isAuthenticated, getSocketTicket])

  return (
    <SocketContext.Provider
      value={{
        socket: isAuthenticated ? socket : null,
        isConnected: isAuthenticated ? isConnected : false,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}
