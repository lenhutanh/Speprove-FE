'use client'

import { Button } from '@/components/ui/button'
import { HTTP_STATUS } from '@/constants'
import { isApiError } from '@/lib/api-error'
import type { ApiResponse, OtpCooldownResType } from '@/types'
import { describeFailure } from '@/utils/failure-text.util'
import {
  readOtpCooldownRemaining,
  saveOtpCooldown,
} from '@/utils/otp-cooldown.util'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

interface ResendCodeProps {
  /** One of `VERIFY_TARGET`: every kind of code has its own wait */
  target: string
  email: string
  resend: () => Promise<ApiResponse<OtpCooldownResType>>
}

const secondsToWait = (error: Error) =>
  isApiError(error) && error.status === HTTP_STATUS.TOO_MANY_REQUESTS
    ? Number(error.message.match(/(\d+)s\b/)?.[1] ?? 0)
    : 0

/** Asks for another code once the wait is over. The wait survives a reload. */
export function ResendCode({ target, email, resend }: ResendCodeProps) {
  const [cooldown, setCooldown] = useState(() =>
    readOtpCooldownRemaining(target, email),
  )
  const wait = (seconds: number) =>
    setCooldown(saveOtpCooldown(target, email, seconds))
  const { mutate, isPending } = useMutation({
    mutationFn: resend,
    onSuccess: ({ data }) => {
      toast.success('Đã gửi mã mới')
      wait(data.cooldownSeconds)
    },
    onError: (error) => {
      toast.error(
        describeFailure(error, 'Chưa gửi lại được mã. Bạn thử lại nhé.'),
      )
      wait(secondsToWait(error))
    },
  })

  const isWaiting = cooldown > 0
  useEffect(() => {
    if (!isWaiting) return
    const timer = setInterval(
      () => setCooldown((seconds) => Math.max(0, seconds - 1)),
      1000,
    )
    return () => clearInterval(timer)
  }, [isWaiting])

  return (
    <p className='text-muted-foreground text-[15px]'>
      Chưa nhận được mã?{' '}
      {isWaiting ? (
        `Gửi lại sau ${cooldown} giây.`
      ) : (
        <Button
          type='button'
          variant='link'
          className='h-auto p-0 text-[15px] font-semibold'
          disabled={isPending}
          onClick={() => mutate()}
        >
          Gửi lại mã
        </Button>
      )}
    </p>
  )
}
