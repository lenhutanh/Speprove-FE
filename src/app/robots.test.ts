import { describe, expect, it } from 'vitest'
import robots from './robots'

describe('[AC4, AC7] robots', () => {
  it('generates robots.txt rules and points to the sitemap from envConfig', () => {
    const robotsConfig = robots()
    expect(robotsConfig.sitemap).toMatch(/\/sitemap\.xml$/)
    expect(robotsConfig.rules).toBeTruthy()
  })
})
