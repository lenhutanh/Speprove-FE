import { getBandScoreMeta } from '@/lib/band-score'
import { describe, expect, it } from 'vitest'

describe('getBandScoreMeta', () => {
  it('treats band 0 as weak and null/undefined as unscored', () => {
    expect(getBandScoreMeta(0).level).toBe('weak')
    expect(getBandScoreMeta(0).variant).toBe('destructive')
    expect(getBandScoreMeta(null).level).toBe('unscored')
    expect(getBandScoreMeta(undefined).level).toBe('unscored')
    expect(getBandScoreMeta(7.5).level).toBe('good')
  })
})
