import { describe, expect, it } from 'vitest'
import { importWordsSchema, wordSchema } from './vocabulary.schema'

const word = {
  text: 'bustling',
  type: 'ADJECTIVE',
  cefr: 'C1',
  meaningVi: 'nhộn nhịp',
  example: 'A bustling street.',
}

describe('wordSchema', () => {
  it('[AC5, AC24] requires a CEFR code and accepts an empty IPA', () => {
    expect(
      wordSchema.safeParse({ ...word, ipaUs: '', ipaUk: '' }).success,
    ).toBe(true)
    expect(wordSchema.safeParse({ ...word, cefr: '' }).success).toBe(false)
    expect(
      wordSchema.safeParse({ ...word, text: 'a'.repeat(256) }).success,
    ).toBe(false)
  })
})

describe('importWordsSchema', () => {
  it('[AC17, AC19] bounds the list and names a repeated word', () => {
    expect(importWordsSchema.safeParse([word]).success).toBe(true)
    expect(importWordsSchema.safeParse([]).success).toBe(false)
    expect(importWordsSchema.safeParse(Array(101).fill(word)).success).toBe(
      false,
    )
    const repeated = importWordsSchema.safeParse([
      word,
      { ...word, text: ' BUSTLING ' },
    ])
    expect(repeated.error?.issues[0].path).toEqual([1, 'text'])
  })
})
