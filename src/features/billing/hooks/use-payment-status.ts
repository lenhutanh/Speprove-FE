'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { SOCKET_EVENTS } from '@/constants'
import { usePaymentQuery } from '@/features/billing/payment.query'
import {
  PaymentResponse,
  PaymentUpdatedEvent,
} from '@/features/billing/payment.type'
import { useCountdown } from '@/hooks'
import { paymentKeys } from '@/queries/query-keys'
import { ApiResponse } from '@/types'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo } from 'react'

function getRemainingSeconds(expiresAt?: string): number {
  if (!expiresAt) return 0
  const expireTime = new Date(expiresAt).getTime()
  if (Number.isNaN(expireTime)) return 0
  const diff = Math.floor((expireTime - Date.now()) / 1000)
  return diff > 0 ? diff : 0
}

export function usePaymentStatus(
  payment: PaymentResponse | null,
  open: boolean,
) {
  const queryClient = useQueryClient()
  const { socket } = useSocket()

  const initialSeconds = useMemo(
    () => (open ? getRemainingSeconds(payment?.expiresAt) : 0),
    [open, payment?.expiresAt],
  )

  const { display, isExpired } = useCountdown(initialSeconds)
  const paymentId = payment?.id ?? ''

  const paymentQuery = usePaymentQuery(paymentId, {
    enabled: Boolean(paymentId) && open && !isExpired,
    refetchOnWindowFocus: true,
  })

  const { refetch } = paymentQuery

  useEffect(() => {
    if (!socket || !open || !paymentId) return

    const handlePaymentUpdated = (event: PaymentUpdatedEvent) => {
      if (event.paymentId !== paymentId) return

      queryClient.setQueryData<ApiResponse<PaymentResponse>>(
        paymentKeys.detail(paymentId),
        (prev) => {
          if (!prev?.data) {
            return payment
              ? {
                  success: true,
                  message: 'Updated via socket',
                  data: { ...payment, status: event.status },
                }
              : prev
          }
          return {
            ...prev,
            data: { ...prev.data, status: event.status },
          }
        },
      )
    }

    const handleReconnect = () => {
      void refetch()
    }

    socket.on(SOCKET_EVENTS.PAYMENT_UPDATED, handlePaymentUpdated)
    socket.on('connect', handleReconnect)

    return () => {
      socket.off(SOCKET_EVENTS.PAYMENT_UPDATED, handlePaymentUpdated)
      socket.off('connect', handleReconnect)
    }
  }, [socket, open, paymentId, payment, queryClient, refetch])

  return {
    paymentDetail: paymentQuery.data?.data ?? payment,
    display,
    isExpired,
    isError: paymentQuery.isError,
  }
}
