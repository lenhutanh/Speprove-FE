import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '@/constants'
import { z } from 'zod'
import {
  VOCABULARY_CEFR,
  VOCABULARY_LEVEL,
  VOCABULARY_LIMITS,
  VOCABULARY_TYPE,
} from './vocabulary.constants'

export const getVocabularyQuerySchema = z.object({
  questionId: z.string().regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE),
  level: z.enum(Object.values(VOCABULARY_LEVEL)).optional(),
  limit: z.number().int().min(1).max(100).optional(),
})

const requiredText = (label: string, max: number) =>
  z
    .string({ message: `Vui lòng nhập ${label}` })
    .trim()
    .min(1, `Vui lòng nhập ${label}`)
    .max(max, `Tối đa ${max} ký tự`)

const optionalIpa = z
  .string()
  .trim()
  .max(VOCABULARY_LIMITS.IPA_MAX, `Tối đa ${VOCABULARY_LIMITS.IPA_MAX} ký tự`)
  .optional()

export const wordSchema = z.object({
  text: requiredText('từ vựng', VOCABULARY_LIMITS.TEXT_MAX),
  type: z.enum(VOCABULARY_TYPE, { message: 'Vui lòng chọn loại từ' }),
  cefr: z.enum(VOCABULARY_CEFR, { message: 'Vui lòng chọn cấp độ CEFR' }),
  meaningVi: requiredText('nghĩa tiếng Việt', VOCABULARY_LIMITS.MEANING_MAX),
  example: requiredText('ví dụ', VOCABULARY_LIMITS.EXAMPLE_MAX),
  ipaUs: optionalIpa,
  ipaUk: optionalIpa,
})

export type WordFormValues = z.infer<typeof wordSchema>

const wordKey = (word: { text: string; type: string }) =>
  `${word.type}:${word.text.trim().replace(/\s+/g, ' ').toLowerCase()}`

export const importWordsSchema = z
  .array(
    wordSchema.extend({
      ipaUs: requiredText('phiên âm', VOCABULARY_LIMITS.IPA_MAX).optional(),
      ipaUk: requiredText('phiên âm', VOCABULARY_LIMITS.IPA_MAX).optional(),
    }),
    { message: 'JSON phải là một danh sách từ vựng' },
  )
  .min(1, 'Danh sách cần ít nhất 1 từ')
  .max(
    VOCABULARY_LIMITS.IMPORT_MAX,
    `Tối đa ${VOCABULARY_LIMITS.IMPORT_MAX} từ mỗi lần nhập`,
  )
  .superRefine((words, ctx) => {
    const seen = new Set<string>()
    words.forEach((word, index) => {
      const key = wordKey(word)
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'text'],
          message: 'Từ này bị lặp trong danh sách',
        })
      }
      seen.add(key)
    })
  })
