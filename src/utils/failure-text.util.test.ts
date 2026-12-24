import { ErrorCodes } from '@/constants'
import { ApiError } from '@/lib/api-error'
import { describe, expect, it } from 'vitest'
import { describeFailure } from './failure-text.util'

const FAILURE = 'Chưa lưu được. Bạn thử lại nhé.'

const refused = (errorCode?: string, status = 409) =>
  new ApiError(status, { message: 'An English message', errorCode })

describe('describeFailure', () => {
  it('never shows the message of the backend', () => {
    expect(describeFailure(refused('SOMETHING_NEW'), FAILURE)).toBe(FAILURE)
    expect(describeFailure(new Error('boom'), FAILURE)).toBe(FAILURE)
  })

  it('names a cause that the screen knows', () => {
    const byCode = { [ErrorCodes.DUPLICATE_ENTRY]: 'Tên này đã có rồi.' }

    expect(
      describeFailure(refused(ErrorCodes.DUPLICATE_ENTRY), FAILURE, byCode),
    ).toBe('Tên này đã có rồi.')
  })

  it('names the causes that every screen shares', () => {
    expect(describeFailure(refused(ErrorCodes.FORBIDDEN, 403), FAILURE)).toBe(
      'Tài khoản của bạn không có quyền làm việc này.',
    )
  })

  it('says so when the request never reached the server', () => {
    expect(describeFailure(refused(undefined, 0), FAILURE)).toMatch(
      /Không kết nối được/,
    )
  })
})
