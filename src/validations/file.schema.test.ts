import { FILE_PURPOSE, LIMIT_IMAGE_SIZE } from '@/constants'
import { describe, expect, it } from 'vitest'
import { uploadFileSchema } from './file.schema'

const fileOf = (name: string, type: string, size = 10) =>
  new File([new Uint8Array(size)], name, { type })

const firstIssue = (input: unknown) =>
  uploadFileSchema.safeParse(input).error?.issues[0]

describe('uploadFileSchema', () => {
  it('checks an avatar against the image rules', () => {
    expect(
      uploadFileSchema.safeParse({
        purpose: FILE_PURPOSE.AVATAR,
        file: fileOf('me.webp', 'image/webp'),
      }).success,
    ).toBe(true)
    expect(
      firstIssue({
        purpose: FILE_PURPOSE.AVATAR,
        file: fileOf('me.mp3', 'audio/mpeg'),
      })?.path,
    ).toEqual(['file'])
  })

  it('checks a speaking answer against the audio rules', () => {
    expect(
      uploadFileSchema.safeParse({
        purpose: FILE_PURPOSE.SPEAKING_AUDIO,
        file: fileOf('recording.webm', 'audio/webm;codecs=opus'),
      }).success,
    ).toBe(true)
    expect(
      uploadFileSchema.safeParse({
        purpose: FILE_PURPOSE.SPEAKING_AUDIO,
        file: fileOf('me.png', 'image/png'),
      }).success,
    ).toBe(false)
  })

  it('uses the image size limit for an avatar', () => {
    expect(
      firstIssue({
        purpose: FILE_PURPOSE.AVATAR,
        file: fileOf('me.png', 'image/png', LIMIT_IMAGE_SIZE + 1),
      })?.message,
    ).toMatch(/^File quá lớn/)
  })

  it('refuses an unknown purpose and a value that is not a file', () => {
    expect(
      firstIssue({ purpose: 'TOPIC_IMAGE', file: fileOf('a.png', 'image/png') })
        ?.message,
    ).toBe('Mục đích upload không hợp lệ')
    expect(
      firstIssue({ purpose: FILE_PURPOSE.AVATAR, file: 'a.png' })?.message,
    ).toBe('Vui lòng cung cấp file hợp lệ')
  })
})
