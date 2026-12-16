import {
  ALLOWED_AUDIO_EXTENSIONS,
  ALLOWED_AUDIO_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
  ALLOWED_IMAGE_TYPES,
  FILE_PURPOSE,
  LIMIT_AUDIO_SIZE,
  LIMIT_IMAGE_SIZE,
} from '@/constants'
import { validateFile } from '@/utils'
import z from 'zod'

export const uploadFileSchema = z
  .object({
    purpose: z.nativeEnum(FILE_PURPOSE, {
      message: 'Mục đích upload không hợp lệ',
    }),
    file: z.instanceof(File, { message: 'Vui lòng cung cấp file hợp lệ' }),
  })
  .superRefine(({ file, purpose }, ctx) => {
    const result =
      purpose === FILE_PURPOSE.AVATAR ||
      purpose === FILE_PURPOSE.FORECAST_THUMBNAIL
        ? validateFile(
            file,
            LIMIT_IMAGE_SIZE,
            ALLOWED_IMAGE_EXTENSIONS,
            ALLOWED_IMAGE_TYPES,
          )
        : validateFile(
            file,
            LIMIT_AUDIO_SIZE,
            ALLOWED_AUDIO_EXTENSIONS,
            ALLOWED_AUDIO_TYPES,
          )

    if (!result.isValid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: result.error,
        path: ['file'],
      })
    }
  })
