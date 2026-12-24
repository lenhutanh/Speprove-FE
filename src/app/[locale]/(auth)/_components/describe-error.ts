import { ErrorCodes } from '@/constants'
import type { ApiError } from '@/lib/api-error'
import type { ReactNode } from 'react'

const COMMON_TEXTS: Record<string, ReactNode> = {
  [ErrorCodes.TOO_MANY_REQUESTS]:
    'Bạn thử hơi nhiều lần rồi. Đợi ít phút rồi thử lại nhé.',
}

/** The backend answers in English, so every error a person can cause has its own text. */
export const describeError =
  (texts: Record<string, ReactNode>) =>
  ({ errorCode = '', message }: ApiError): ReactNode =>
    texts[errorCode] ?? COMMON_TEXTS[errorCode] ?? message
