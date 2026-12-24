import { describe, expect, it } from 'vitest'
import { isPrivatePath } from './private-path'

describe('isPrivatePath', () => {
  it.each(['/account', '/learning-path', '/admin/voices', '/payment'])(
    '%s needs a session',
    (path) => expect(isPrivatePath(path)).toBe(true),
  )

  it.each(['/', '/login', '/forecast', '/mock-test', '/voice-rooms'])(
    '%s is open to guests',
    (path) => expect(isPrivatePath(path)).toBe(false),
  )
})
