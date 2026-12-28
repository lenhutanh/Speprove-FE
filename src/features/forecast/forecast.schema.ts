import {
  OBJECT_ID_RULE,
  OBJECT_ID_RULE_MESSAGE,
  PART2_CATEGORY,
} from '@/constants'
import {
  difficultySchema,
  themeCodeSchema,
} from '@/features/question-bank/question-bank.schema'
import { z } from 'zod'
import { FORECAST_LIMITS, latestForecastYear } from './forecast.constants'

const quarterSchema = z
  .number({ message: 'Vui lòng chọn quý' })
  .int()
  .min(FORECAST_LIMITS.QUARTER_MIN, 'Quý phải từ 1 đến 3')
  .max(FORECAST_LIMITS.QUARTER_MAX, 'Quý phải từ 1 đến 3')

const yearSchema = z
  .number({ message: 'Vui lòng nhập năm' })
  .int('Năm phải là số nguyên')
  .min(FORECAST_LIMITS.YEAR_MIN, `Năm tối thiểu là ${FORECAST_LIMITS.YEAR_MIN}`)
  .refine(
    (year) => year <= latestForecastYear(),
    `Năm tối đa là ${latestForecastYear()}`,
  )

const descriptionSchema = z
  .string()
  .max(
    FORECAST_LIMITS.DESCRIPTION_MAX,
    `Mô tả tối đa ${FORECAST_LIMITS.DESCRIPTION_MAX} ký tự`,
  )

export const createForecastSchema = z.object({
  quarter: quarterSchema,
  year: yearSchema,
  description: descriptionSchema.optional(),
  thumbnailId: z
    .string()
    .regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE)
    .optional(),
})

export const updateForecastSchema = z.object({
  name: z
    .string()
    .trim()
    .min(FORECAST_LIMITS.NAME_MIN, 'Tên không được để trống')
    .max(
      FORECAST_LIMITS.NAME_MAX,
      `Tên tối đa ${FORECAST_LIMITS.NAME_MAX} ký tự`,
    ),
  quarter: quarterSchema,
  year: yearSchema,
  description: descriptionSchema.optional(),
  thumbnailId: z
    .string()
    .regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE)
    .nullable()
    .optional(),
})

const questionContentSchema = z
  .string()
  .trim()
  .min(1, 'Nội dung câu hỏi không được để trống')
  .max(
    FORECAST_LIMITS.QUESTION_CONTENT_MAX,
    `Nội dung câu hỏi tối đa ${FORECAST_LIMITS.QUESTION_CONTENT_MAX} ký tự`,
  )

const normalizeText = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, ' ')

function findDuplicateIndexes(
  items: string[],
  normalizer: (s: string) => string,
) {
  const seen = new Map<string, number>()
  const duplicates: number[] = []
  items.forEach((item, index) => {
    const key = normalizer(item)
    if (seen.has(key)) {
      duplicates.push(index)
    } else {
      seen.set(key, index)
    }
  })
  return duplicates
}

export const importForecastSchema = z
  .object({
    quarter: quarterSchema,
    year: yearSchema,
    part1: z
      .array(
        z.object({
          topicName: z
            .string()
            .trim()
            .min(1, 'Tên chủ đề không được để trống')
            .max(
              FORECAST_LIMITS.TOPIC_NAME_MAX,
              `Tên chủ đề tối đa ${FORECAST_LIMITS.TOPIC_NAME_MAX} ký tự`,
            ),
          difficulty: difficultySchema.optional(),
          theme: themeCodeSchema.optional(),
          questions: z
            .array(questionContentSchema)
            .min(
              FORECAST_LIMITS.QUESTIONS_PER_TOPIC_MIN,
              'Mỗi chủ đề cần ít nhất 1 câu hỏi',
            )
            .max(
              FORECAST_LIMITS.QUESTIONS_PER_TOPIC_MAX,
              `Mỗi chủ đề tối đa ${FORECAST_LIMITS.QUESTIONS_PER_TOPIC_MAX} câu hỏi`,
            ),
        }),
      )
      .max(
        FORECAST_LIMITS.TOPICS_MAX,
        `Tối đa ${FORECAST_LIMITS.TOPICS_MAX} chủ đề Part 1`,
      )
      .default([]),
    part23: z
      .array(
        z.object({
          cueCard: questionContentSchema,
          category: z.nativeEnum(PART2_CATEGORY),
          difficulty: difficultySchema.optional(),
          theme: themeCodeSchema.optional(),
          bullets: z
            .array(
              z
                .string()
                .trim()
                .min(1, 'Gợi ý không được để trống')
                .max(
                  FORECAST_LIMITS.BULLET_MAX,
                  `Mỗi gợi ý tối đa ${FORECAST_LIMITS.BULLET_MAX} ký tự`,
                ),
            )
            .max(
              FORECAST_LIMITS.BULLETS_MAX,
              `Tối đa ${FORECAST_LIMITS.BULLETS_MAX} gợi ý`,
            )
            .default([]),
          part3Questions: z
            .array(questionContentSchema)
            .min(
              FORECAST_LIMITS.PART3_PER_CUE_CARD_MIN,
              'Mỗi Cue Card cần ít nhất 1 câu Part 3',
            )
            .max(
              FORECAST_LIMITS.PART3_PER_CUE_CARD_MAX,
              `Mỗi Cue Card tối đa ${FORECAST_LIMITS.PART3_PER_CUE_CARD_MAX} câu Part 3`,
            ),
        }),
      )
      .max(
        FORECAST_LIMITS.CUE_CARDS_MAX,
        `Tối đa ${FORECAST_LIMITS.CUE_CARDS_MAX} Cue Card`,
      )
      .default([]),
  })
  .superRefine(({ part1, part23 }, ctx) => {
    if (part1.length === 0 && part23.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['part1'],
        message: 'Cần có ít nhất 1 chủ đề Part 1 hoặc 1 Cue Card Part 2',
      })
    }

    for (const index of findDuplicateIndexes(
      part1.map((t) => t.topicName),
      normalizeText,
    )) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['part1', index, 'topicName'],
        message: 'Chủ đề Part 1 bị trùng trong danh sách',
      })
    }

    part1.forEach((topic, topicIndex) => {
      for (const index of findDuplicateIndexes(
        topic.questions,
        normalizeText,
      )) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['part1', topicIndex, 'questions', index],
          message: 'Câu hỏi Part 1 bị trùng trong chủ đề',
        })
      }
    })

    for (const index of findDuplicateIndexes(
      part23.map((card) => card.cueCard),
      normalizeText,
    )) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['part23', index, 'cueCard'],
        message: 'Cue Card bị trùng trong danh sách',
      })
    }

    part23.forEach((card, cardIndex) => {
      for (const index of findDuplicateIndexes(
        card.part3Questions,
        normalizeText,
      )) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['part23', cardIndex, 'part3Questions', index],
          message: 'Câu hỏi Part 3 bị trùng trong Cue Card',
        })
      }
    })
  })

export type CreateForecastFormValues = z.infer<typeof createForecastSchema>
export type UpdateForecastFormValues = z.infer<typeof updateForecastSchema>
export type ImportForecastFormValues = z.infer<typeof importForecastSchema>
