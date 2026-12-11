import { describe, expect, it } from 'vitest'
import { validateFile } from './file.util'

const MB = 1024 * 1024
const rules = [2 * MB, ['.png'], ['image/png']] as const

const fileOf = (name: string, type: string, size = 10) =>
  new File([new Uint8Array(size)], name, { type })

describe('validateFile', () => {
  it('accepts a file within the size, type and extension rules', () => {
    expect(validateFile(fileOf('photo.PNG', 'image/png'), ...rules)).toEqual({
      isValid: true,
    })
  })

  it('reads the type without its parameters', () => {
    expect(
      validateFile(fileOf('a.png', 'Image/PNG; charset=binary'), ...rules)
        .isValid,
    ).toBe(true)
  })

  it('refuses a file over the limit and states both sizes', () => {
    expect(
      validateFile(fileOf('a.png', 'image/png', 3 * MB), ...rules),
    ).toEqual({
      isValid: false,
      error: 'File quá lớn (3.0MB). Giới hạn là 2MB',
    })
  })

  it('refuses a type outside the list', () => {
    expect(validateFile(fileOf('a.png', 'image/gif'), ...rules).error).toBe(
      'Định dạng file không được hỗ trợ.',
    )
  })

  it('refuses an extension outside the list, even with an allowed type', () => {
    expect(validateFile(fileOf('a.gif', 'image/png'), ...rules).error).toBe(
      'Phần mở rộng file (extension) không hợp lệ.',
    )
  })
})
