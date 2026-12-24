import { describe, expect, it } from 'vitest'
import { buildProfileChanges } from './account.util'

describe('account.util', () => {
  it('[AC8] sends only changed fields and converts cleared phone to null', () => {
    const user = {
      fullName: 'Learner',
      phone: '+84912345678',
    }

    expect(
      buildProfileChanges(
        {
          fullName: 'Learner',
          avatarId: undefined,
          phone: '+84 912 345 678',
        },
        user,
      ),
    ).toEqual({})

    expect(
      buildProfileChanges(
        {
          fullName: 'Learner',
          avatarId: undefined,
          phone: '   ',
        },
        user,
      ),
    ).toEqual({ phone: null })
  })
})
