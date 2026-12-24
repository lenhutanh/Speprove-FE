'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { SOCKET_EVENTS } from '@/constants'
import { PAYMENT_STATUS } from '@/features/billing/payment.constants'
import { usePaymentQuery } from '@/features/billing/payment.query'
import { PaymentUpdatedEvent } from '@/features/billing/payment.type'
import { useCountdown } from '@/hooks'
import { useEffect, useMemo } from 'react'

const secondsUntil = (iso: string | undefined) =>
  iso
    ? Math.max(0, Math.floor((new Date(iso).getTime() - Date.now()) / 1000))
    : 0

/** Follows one payment. Money that arrives after the code expired still counts. */
export function usePaymentStatus(paymentId: string) {
  const { socket } = useSocket()
  const { data, isError, refetch } = usePaymentQuery(paymentId)
  const payment = data?.data

  const seconds = useMemo(
    () => secondsUntil(payment?.expiresAt),
    [payment?.expiresAt],
  )
  const { display, isExpired } = useCountdown(seconds)

  useEffect(() => {
    if (!socket) return

    const refresh = () => void refetch()
    const onUpdated = (event: PaymentUpdatedEvent) => {
      if (event.paymentId === paymentId) refresh()
    }
    socket.on(SOCKET_EVENTS.PAYMENT_UPDATED, onUpdated)
    socket.on('connect', refresh)
    return () => {
      socket.off(SOCKET_EVENTS.PAYMENT_UPDATED, onUpdated)
      socket.off('connect', refresh)
    }
  }, [socket, paymentId, refetch])

  return {
    payment,
    isError,
    timeLeft: display,
    isPaid: payment?.status === PAYMENT_STATUS.SUCCESS,
    isOver: payment?.status !== PAYMENT_STATUS.PENDING || isExpired,
  }
}
