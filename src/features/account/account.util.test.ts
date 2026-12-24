import { describe, expect, it } from 'vitest'
import type { ProfileFormValues } from './account.schema'
import { buildProfileChanges } from './account.util'

const user = {
  fullName: 'Learner',
  phone: '+84912345678',
  bio: 'Mình hay run.',
  occupation: 'STUDENT' as const,
  interests: ['TRAVEL' as const],
}

const unchanged: ProfileFormValues = { ...user, avatarId: undefined }

describe('buildProfileChanges', () => {
  it('[AC8] sends nothing when only the spaces of the phone differ', () => {
    expect(
      buildProfileChanges({ ...unchanged, phone: '+84 912 345 678' }, user),
    ).toEqual({})
  })

  it('[AC8] sends only changed fields and clears the phone with null', () => {
    expect(buildProfileChanges({ ...unchanged, phone: '   ' }, user)).toEqual({
      phone: null,
    })
  })

  it('[AC23] sends a changed introduction, and clears it', () => {
    expect(
      buildProfileChanges(
        { ...unchanged, bio: '', occupation: null, interests: ['MUSIC'] },
        user,
      ),
    ).toEqual({ bio: '', occupation: null, interests: ['MUSIC'] })
  })
})
