import { PART2_CATEGORY } from '@/constants'
import { describe, expect, it } from 'vitest'
import { latestForecastYear } from './forecast.constants'
import {
  createForecastSchema,
  importForecastSchema,
  updateForecastSchema,
} from './forecast.schema'

describe('forecast.schema', () => {
  it('validates createForecastSchema with valid quarter and year', () => {
    const result = createForecastSchema.safeParse({
      quarter: 1,
      year: 2026,
      description: 'Draft Q1',
    })
    expect(result.success).toBe(true)
  })

  it('rejects out-of-range quarter and year in createForecastSchema', () => {
    expect(
      createForecastSchema.safeParse({ quarter: 4, year: 2026 }).success,
    ).toBe(false)
    expect(
      createForecastSchema.safeParse({
        quarter: 1,
        year: latestForecastYear() + 1,
      }).success,
    ).toBe(false)
  })

  it('allows nullable thumbnailId in updateForecastSchema', () => {
    const result = updateForecastSchema.safeParse({
      name: 'Forecast Q1 2026',
      quarter: 1,
      year: 2026,
      thumbnailId: null,
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty importForecastSchema when both part1 and part23 are empty', () => {
    const result = importForecastSchema.safeParse({
      quarter: 1,
      year: 2026,
      part1: [],
      part23: [],
    })
    expect(result.success).toBe(false)
  })

  it('rejects duplicate topicName or cueCard in importForecastSchema', () => {
    const dupTopic = importForecastSchema.safeParse({
      quarter: 1,
      year: 2026,
      part1: [
        { topicName: 'Work', questions: ['Q1?'] },
        { topicName: '  work ', questions: ['Q2?'] },
      ],
      part23: [],
    })
    expect(dupTopic.success).toBe(false)

    const dupCueCard = importForecastSchema.safeParse({
      quarter: 1,
      year: 2026,
      part1: [],
      part23: [
        {
          cueCard: 'Describe a book',
          category: PART2_CATEGORY.OBJECT,
          bullets: [],
          part3Questions: ['P3?'],
        },
        {
          cueCard: 'describe a book',
          category: PART2_CATEGORY.OBJECT,
          bullets: [],
          part3Questions: ['P3?'],
        },
      ],
    })
    expect(dupCueCard.success).toBe(false)
  })

  it('keeps the optional difficulty of a topic and a cue card, and refuses an unknown one', () => {
    const file = (difficulty: string) => ({
      quarter: 1,
      year: 2026,
      part1: [{ topicName: 'Music', difficulty, questions: ['Can you sing?'] }],
      part23: [
        {
          cueCard: 'Describe a place',
          category: 'PLACE',
          difficulty,
          part3Questions: ['Why do people travel?'],
        },
      ],
    })

    const read = importForecastSchema.parse(file('HARD'))
    expect([read.part1[0].difficulty, read.part23[0].difficulty]).toEqual([
      'HARD',
      'HARD',
    ])
    expect(importForecastSchema.safeParse(file('NOPE')).success).toBe(false)
  })

  it('[learning-path-v2 AC2] keeps the optional theme of a topic and a cue card', () => {
    const read = importForecastSchema.parse({
      quarter: 1,
      year: 2026,
      part1: [
        { topicName: 'Music', theme: 'arts', questions: ['Can you sing?'] },
      ],
      part23: [
        {
          cueCard: 'Describe a place',
          category: 'PLACE',
          theme: 'travel',
          part3Questions: ['Why do people travel?'],
        },
      ],
    })

    expect([read.part1[0].theme, read.part23[0].theme]).toEqual([
      'arts',
      'travel',
    ])
  })
})
