import { PART2_CATEGORY, PART_KIND } from '@/constants'
import { describe, expect, it } from 'vitest'
import {
  QUESTION_LIMITS,
  THEME_LIMITS,
  TOPIC_LIMITS,
} from './question-bank.constants'
import {
  importCueCardsSchema,
  importQuestionsSchema,
  questionSchema,
  themeSchema,
  topicSchema,
  updateQuestionSchema,
} from './question-bank.schema'

const id = 'a'.repeat(24)

describe('themeSchema', () => {
  it('trims the name, bounds it and wants a letter or a digit', () => {
    const read = (name: string) => themeSchema.safeParse({ name })

    expect(read('  Ẩm thực ').data?.name).toBe('Ẩm thực')
    expect(read('  ').success).toBe(false)
    expect(read('???').success).toBe(false)
    expect(read('a'.repeat(THEME_LIMITS.NAME_MAX)).success).toBe(true)
    expect(read('a'.repeat(THEME_LIMITS.NAME_MAX + 1)).success).toBe(false)
  })
})

describe('topicSchema', () => {
  it('trims the name and bounds it', () => {
    const read = (name: string) =>
      topicSchema.safeParse({ name, difficulty: 'MEDIUM', themeId: 'none' })

    expect(read('  Music ').data?.name).toBe('Music')
    expect(read('   ').success).toBe(false)
    expect(read('a'.repeat(TOPIC_LIMITS.NAME_MAX)).success).toBe(true)
    expect(read('a'.repeat(TOPIC_LIMITS.NAME_MAX + 1)).success).toBe(false)
  })
})

describe('questionSchema', () => {
  it('asks Part 1 for a topic, Part 2 for a category and Part 3 for a cue card', () => {
    expect(
      questionSchema.safeParse({
        part: PART_KIND.ONE,
        content: 'Ok?',
        topicId: id,
      }).success,
    ).toBe(true)
    expect(
      questionSchema.safeParse({ part: PART_KIND.ONE, content: 'Ok?' }).success,
    ).toBe(false)
    expect(
      questionSchema.safeParse({
        part: PART_KIND.TWO,
        content: 'Describe a place',
        category: PART2_CATEGORY.PLACE,
        difficulty: 'MEDIUM',
        themeId: 'none',
        bulletPoints: '',
      }).success,
    ).toBe(true)
    expect(
      questionSchema.safeParse({
        part: PART_KIND.TWO,
        content: 'Describe a place',
        difficulty: 'MEDIUM',
        themeId: 'none',
        bulletPoints: '',
      }).success,
    ).toBe(false)
    expect(
      questionSchema.safeParse({
        part: PART_KIND.THREE,
        content: 'Why?',
        parentId: 'nope',
      }).success,
    ).toBe(false)
  })

  it('bounds the content, the number of bullet points and each bullet point', () => {
    const part2 = {
      part: PART_KIND.TWO,
      category: PART2_CATEGORY.PLACE,
      difficulty: 'MEDIUM',
      themeId: 'none',
    }
    const send = (content: string, bulletPoints = '') =>
      questionSchema.safeParse({ ...part2, content, bulletPoints }).success

    expect(send('a'.repeat(QUESTION_LIMITS.CONTENT_MAX))).toBe(true)
    expect(send('a'.repeat(QUESTION_LIMITS.CONTENT_MAX + 1))).toBe(false)
    expect(
      send('x', Array(QUESTION_LIMITS.BULLETS_MAX).fill('b').join('\n')),
    ).toBe(true)
    expect(
      send(
        'x',
        Array(QUESTION_LIMITS.BULLETS_MAX + 1)
          .fill('b')
          .join('\n'),
      ),
    ).toBe(false)
    expect(send('x', 'b'.repeat(QUESTION_LIMITS.BULLET_MAX))).toBe(true)
    expect(send('x', 'b'.repeat(QUESTION_LIMITS.BULLET_MAX + 1))).toBe(false)
    expect(send('x', 'one\n\n  \ntwo')).toBe(true)
  })

  it('keeps the edit form to content, category and bullet points', () => {
    expect(updateQuestionSchema.safeParse({ content: 'New?' }).success).toBe(
      true,
    )
    expect(updateQuestionSchema.safeParse({ content: '' }).success).toBe(false)
  })
})

describe('importQuestionsSchema', () => {
  const many = (count: number) =>
    Array.from({ length: count }, (_, i) => `Question ${i}`)

  it('takes a list of 1 to the maximum texts', () => {
    expect(importQuestionsSchema.safeParse(many(1)).success).toBe(true)
    expect(
      importQuestionsSchema.safeParse(many(QUESTION_LIMITS.IMPORT_MAX)).success,
    ).toBe(true)
    expect(importQuestionsSchema.safeParse([]).success).toBe(false)
    expect(
      importQuestionsSchema.safeParse(many(QUESTION_LIMITS.IMPORT_MAX + 1))
        .success,
    ).toBe(false)
  })

  it('refuses what is not a list of strings', () => {
    expect(importQuestionsSchema.safeParse({ questions: ['a'] }).success).toBe(
      false,
    )
    expect(importQuestionsSchema.safeParse([1, 2]).success).toBe(false)
    expect(importQuestionsSchema.safeParse('Do you sing?').success).toBe(false)
  })

  it('names the item of an empty or too long text', () => {
    const result = importQuestionsSchema.safeParse([
      'Ok?',
      '   ',
      'a'.repeat(QUESTION_LIMITS.CONTENT_MAX + 1),
    ])

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path)).toEqual([[1], [2]])
  })

  it('names the item that repeats an earlier one, ignoring case and spaces', () => {
    const result = importQuestionsSchema.safeParse([
      'Do you sing?',
      'Other?',
      '  do   you SING? ',
    ])

    expect(result.error?.issues.map((issue) => issue.path)).toEqual([[2]])
  })
})

describe('importCueCardsSchema', () => {
  const card = { content: 'Describe a place', category: 'PLACE' }

  it('takes cue cards, and gives a card with no bullets an empty list', () => {
    const result = importCueCardsSchema.parse([card])

    expect(result).toEqual([{ ...card, bulletPoints: [] }])
  })

  it('refuses an empty list, a list over the limit and a card that is not an object', () => {
    const over = Array.from(
      { length: QUESTION_LIMITS.IMPORT_MAX + 1 },
      (_, i) => ({
        ...card,
        content: `Describe ${i}`,
      }),
    )

    for (const value of [[], over, ['Describe a place'], 'text']) {
      expect(importCueCardsSchema.safeParse(value).success).toBe(false)
    }
  })

  it('refuses a missing or unknown category and too many or too long bullets', () => {
    const bad = [
      { content: 'Describe a place' },
      { ...card, category: 'NOPE' },
      {
        ...card,
        bulletPoints: Array(QUESTION_LIMITS.BULLETS_MAX + 1).fill('a'),
      },
      { ...card, bulletPoints: ['a'.repeat(QUESTION_LIMITS.BULLET_MAX + 1)] },
      { ...card, bulletPoints: [''] },
      { ...card, content: ' ' },
    ]

    for (const item of bad) {
      expect(importCueCardsSchema.safeParse([item]).success).toBe(false)
    }
  })

  it('takes an optional difficulty and refuses an unknown one', () => {
    const [read] = importCueCardsSchema.parse([{ ...card, difficulty: 'HARD' }])
    expect(read.difficulty).toBe('HARD')
    expect(
      importCueCardsSchema.safeParse([{ ...card, difficulty: 'hard' }]).success,
    ).toBe(false)
  })

  it('points at the repeated cue card after normalising', () => {
    const result = importCueCardsSchema.safeParse([
      card,
      { ...card, content: '  DESCRIBE  a place ' },
    ])

    expect(result.success).toBe(false)
    expect(result.error?.issues[0].path).toEqual([1, 'content'])
  })
})
