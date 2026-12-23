import type { ProfileFormValues } from '@/features/account/account.schema'
import type { UpdateProfileType } from '@/features/account/account.type'
import type { UserResType } from '@/types'

export const normalizePhone = (value: string): string | null => {
  const compact = value.replace(/\s+/g, '')
  return compact === '' ? null : compact
}

export const buildProfileChanges = (
  values: ProfileFormValues,
  user: Pick<UserResType, 'fullName' | 'phone'> | null,
): UpdateProfileType => {
  const changes: UpdateProfileType = {}

  if (values.avatarId !== undefined) {
    changes.avatarId = values.avatarId
  }

  const nextName = values.fullName.trim()
  if (nextName !== (user?.fullName ?? '')) {
    changes.fullName = nextName
  }

  const nextPhone = normalizePhone(values.phone)
  if (nextPhone !== (user?.phone ?? null)) {
    changes.phone = nextPhone
  }

  return changes
}
