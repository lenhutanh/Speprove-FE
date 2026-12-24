import { ErrorCodes } from '@/constants'
import { isApiError } from '@/lib/api-error'

const COMMON_FAILURES: Record<string, string> = {
  [ErrorCodes.TOO_MANY_REQUESTS]:
    'Bạn thao tác hơi nhanh. Đợi ít phút rồi thử lại nhé.',
  [ErrorCodes.NOT_FOUND]:
    'Mục này không còn nữa. Tải lại trang để xem danh sách mới.',
  [ErrorCodes.FORBIDDEN]: 'Tài khoản của bạn không có quyền làm việc này.',
  [ErrorCodes.PERMISSION_DENIED]:
    'Tài khoản của bạn không có quyền làm việc này.',
  [ErrorCodes.SERVICE_TIMEOUT]: 'Máy chủ trả lời chậm quá. Bạn thử lại nhé.',
}

const OFFLINE = 'Không kết nối được. Kiểm tra mạng rồi thử lại nhé.'

/**
 * What to tell the admin when an action fails. The backend answers in English,
 * so its message is never shown: `failure` says what did not happen, `byCode`
 * names the causes that the admin can fix.
 */
export const describeFailure = (
  error: unknown,
  failure: string,
  byCode: Record<string, string> = {},
) => {
  if (!isApiError(error)) return failure
  if (error.status === 0) return OFFLINE

  const code = error.errorCode ?? ''
  return byCode[code] ?? COMMON_FAILURES[code] ?? failure
}
