import { describe, expect, it } from 'vitest'
import sitemap from './sitemap'

describe('[AC4, AC7] sitemap', () => {
  it('generates the sitemap URLs with the home page first', () => {
    const entries = sitemap()
    expect(entries.length).toBeGreaterThanOrEqual(4)
    expect(entries[0].priority).toBe(1)
  })
})
