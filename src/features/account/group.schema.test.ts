import { describe, expect, it } from 'vitest'
import { GROUP_LIMITS } from './group.constants'
import { groupSchema } from './group.schema'

const valid = { name: 'Support', description: '', permissionIds: [] }

describe('groupSchema', () => {
  it('accepts a name, an empty description and no permission', () => {
    expect(groupSchema.safeParse(valid).success).toBe(true)
  })

  it('trims the name and refuses one that is too short or too long', () => {
    expect(groupSchema.parse({ ...valid, name: '  Support  ' }).name).toBe(
      'Support',
    )
    expect(groupSchema.safeParse({ ...valid, name: ' ab ' }).success).toBe(
      false,
    )
    expect(
      groupSchema.safeParse({
        ...valid,
        name: 'a'.repeat(GROUP_LIMITS.NAME_MAX + 1),
      }).success,
    ).toBe(false)
  })

  it('refuses a description that is too long', () => {
    expect(
      groupSchema.safeParse({
        ...valid,
        description: 'a'.repeat(GROUP_LIMITS.DESCRIPTION_MAX + 1),
      }).success,
    ).toBe(false)
  })
})
