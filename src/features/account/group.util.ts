import { ErrorCodes } from '@/constants'
import { describeFailure } from '@/utils/failure-text.util'

export const describeGroupFailure = (error: unknown, failure: string) =>
  describeFailure(error, failure, {
    [ErrorCodes.DUPLICATE_ENTRY]: 'Đã có nhóm tên này rồi.',
    [ErrorCodes.FORBIDDEN]: 'Bạn chỉ thêm được quyền mà chính bạn đang có.',
  })
