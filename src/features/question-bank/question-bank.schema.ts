import {
  CONTENT_DIFFICULTY,
  OBJECT_ID_RULE,
  OBJECT_ID_RULE_MESSAGE,
  PART2_CATEGORY,
  PART_KIND,
} from '@/constants'
import { z } from 'zod'
import {
  QUESTION_LIMITS,
  THEME_LIMITS,
  TOPIC_LIMITS,
} from './question-bank.constants'
import { findDuplicateIndexes, splitBulletLines } from './question-bank.util'

export const difficultySchema = z.enum(CONTENT_DIFFICULTY, {
  message: 'Độ khó phải là EASY, MEDIUM hoặc HARD',
})

const idSchema = (message: string) =>
  z.string({ message }).regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE)

/** Names a theme in an import */
export const themeCodeSchema = z
  .string({ message: 'Mã chủ đề lớn phải là một chuỗi' })
  .trim()
  .min(1, 'Mã chủ đề lớn không được để trống')
  .max(
    THEME_LIMITS.SLUG_MAX,
    `Mã chủ đề lớn tối đa ${THEME_LIMITS.SLUG_MAX} ký tự`,
  )

export const themeSchema = z.object({
  name: z
    .string({ message: 'Vui lòng nhập tên chủ đề lớn' })
    .trim()
    .min(1, 'Tên chủ đề lớn không được để trống')
    .max(
      THEME_LIMITS.NAME_MAX,
      `Tên chủ đề lớn tối đa ${THEME_LIMITS.NAME_MAX} ký tự`,
    )
    .refine(
      (name) => /[\p{L}\p{N}]/u.test(name),
      'Tên cần có ít nhất một chữ hoặc số',
    ),
})

export const topicSchema = z.object({
  name: z
    .string({ message: 'Vui lòng nhập tên chủ đề' })
    .trim()
    .min(TOPIC_LIMITS.NAME_MIN, 'Tên chủ đề không được để trống')
    .max(
      TOPIC_LIMITS.NAME_MAX,
      `Tên chủ đề tối đa ${TOPIC_LIMITS.NAME_MAX} ký tự`,
    ),
  difficulty: difficultySchema,
  themeId: z.string(),
})

export const questionContentSchema = z
  .string({ message: 'Vui lòng nhập nội dung câu hỏi' })
  .trim()
  .min(QUESTION_LIMITS.CONTENT_MIN, 'Nội dung câu hỏi không được để trống')
  .max(
    QUESTION_LIMITS.CONTENT_MAX,
    `Nội dung câu hỏi tối đa ${QUESTION_LIMITS.CONTENT_MAX} ký tự`,
  )

const bulletLinesSchema = z.string().superRefine((value, ctx) => {
  const bullets = splitBulletLines(value)
  if (bullets.length > QUESTION_LIMITS.BULLETS_MAX) {
    ctx.addIssue({
      code: 'custom',
      message: `Tối đa ${QUESTION_LIMITS.BULLETS_MAX} gợi ý`,
    })
  }
  if (bullets.some((bullet) => bullet.length > QUESTION_LIMITS.BULLET_MAX)) {
    ctx.addIssue({
      code: 'custom',
      message: `Mỗi gợi ý tối đa ${QUESTION_LIMITS.BULLET_MAX} ký tự`,
    })
  }
})

export const questionSchema = z.discriminatedUnion('part', [
  z.object({
    part: z.literal(PART_KIND.ONE),
    content: questionContentSchema,
    topicId: idSchema('Vui lòng chọn chủ đề'),
  }),
  z.object({
    part: z.literal(PART_KIND.TWO),
    content: questionContentSchema,
    category: z.enum(PART2_CATEGORY, { message: 'Vui lòng chọn loại' }),
    difficulty: difficultySchema,
    themeId: z.string(),
    bulletPoints: bulletLinesSchema,
  }),
  z.object({
    part: z.literal(PART_KIND.THREE),
    content: questionContentSchema,
    parentId: idSchema('Vui lòng chọn cue card'),
  }),
])

export const updateQuestionSchema = z.object({
  content: questionContentSchema,
  topicId: z.string().optional(),
  parentId: z.string().optional(),
  category: z.enum(PART2_CATEGORY).optional(),
  difficulty: difficultySchema.optional(),
  themeId: z.string().optional(),
  bulletPoints: bulletLinesSchema.optional(),
})

export const importQuestionsSchema = z
  .array(z.string({ message: 'Mỗi câu hỏi phải là một chuỗi' }), {
    message: 'JSON phải là một danh sách câu hỏi',
  })
  .min(1, 'Danh sách cần ít nhất 1 câu hỏi')
  .max(
    QUESTION_LIMITS.IMPORT_MAX,
    `Tối đa ${QUESTION_LIMITS.IMPORT_MAX} câu hỏi mỗi lần nhập`,
  )
  .superRefine((items, ctx) => {
    items.forEach((item, index) => {
      const result = questionContentSchema.safeParse(item)
      if (!result.success) {
        ctx.addIssue({
          code: 'custom',
          path: [index],
          message: result.error.issues[0].message,
        })
      }
    })
    for (const index of findDuplicateIndexes(items)) {
      ctx.addIssue({
        code: 'custom',
        path: [index],
        message: 'Câu hỏi bị lặp trong danh sách',
      })
    }
  })

export const importTopicsSchema = z
  .array(
    z
      .string({ message: 'Mỗi chủ đề phải là một chuỗi' })
      .trim()
      .min(TOPIC_LIMITS.NAME_MIN, 'Tên chủ đề không được để trống')
      .max(
        TOPIC_LIMITS.NAME_MAX,
        `Tên chủ đề tối đa ${TOPIC_LIMITS.NAME_MAX} ký tự`,
      ),
    { message: 'JSON phải là một danh sách tên chủ đề' },
  )
  .min(1, 'Danh sách cần ít nhất 1 chủ đề')
  .max(
    TOPIC_LIMITS.IMPORT_MAX,
    `Tối đa ${TOPIC_LIMITS.IMPORT_MAX} chủ đề mỗi lần nhập`,
  )
  .superRefine((names, ctx) => {
    for (const index of findDuplicateIndexes(names)) {
      ctx.addIssue({
        code: 'custom',
        path: [index],
        message: 'Chủ đề bị lặp trong danh sách',
      })
    }
  })

const importCueCardSchema = z.object({
  content: questionContentSchema,
  category: z.enum(PART2_CATEGORY, { message: 'Loại cue card không hợp lệ' }),
  difficulty: difficultySchema.optional(),
  theme: themeCodeSchema.optional(),
  bulletPoints: z
    .array(
      z
        .string({ message: 'Mỗi gợi ý phải là một chuỗi' })
        .trim()
        .min(QUESTION_LIMITS.BULLET_MIN, 'Gợi ý không được để trống')
        .max(
          QUESTION_LIMITS.BULLET_MAX,
          `Mỗi gợi ý tối đa ${QUESTION_LIMITS.BULLET_MAX} ký tự`,
        ),
      { message: 'Gợi ý phải là một danh sách' },
    )
    .max(
      QUESTION_LIMITS.BULLETS_MAX,
      `Tối đa ${QUESTION_LIMITS.BULLETS_MAX} gợi ý`,
    )
    .default([]),
})

export const importCueCardsSchema = z
  .array(importCueCardSchema, {
    message: 'JSON phải là một danh sách cue card',
  })
  .min(1, 'Danh sách cần ít nhất 1 cue card')
  .max(
    QUESTION_LIMITS.IMPORT_MAX,
    `Tối đa ${QUESTION_LIMITS.IMPORT_MAX} cue card mỗi lần nhập`,
  )
  .superRefine((items, ctx) => {
    const contents = items.map((item) => item.content)
    for (const index of findDuplicateIndexes(contents)) {
      ctx.addIssue({
        code: 'custom',
        path: [index, 'content'],
        message: 'Cue card bị lặp trong danh sách',
      })
    }
  })

export type ThemeFormValues = z.infer<typeof themeSchema>
export type TopicFormValues = z.infer<typeof topicSchema>
export type QuestionFormValues = z.infer<typeof questionSchema>
