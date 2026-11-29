import { describe, expect, it } from 'vitest'
import { GET } from './route'

describe('[AC19] GET /api/health', () => {
  it('returns 200 with status ok', async () => {
    const response = GET()
    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({ status: 'ok' })
  })
})
