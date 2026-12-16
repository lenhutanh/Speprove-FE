import { describe, expect, it } from 'vitest'
import { toSlug } from './slug.util'

describe('toSlug', () => {
  it('lowers the case and joins words with a dash', () => {
    expect(toSlug('Describe a park you like!')).toBe('describe-a-park-you-like')
  })

  it('removes Vietnamese accents', () => {
    expect(toSlug('Đề Part 2: Mô tả công viên')).toBe(
      'de-part-2-mo-ta-cong-vien',
    )
  })

  it('cuts at a word boundary without a trailing dash', () => {
    expect(toSlug('Describe a park you like to visit often', 20)).toBe(
      'describe-a-park-you',
    )
  })

  it('gives an empty string for text without letters or digits', () => {
    expect(toSlug('?!')).toBe('')
  })
})
