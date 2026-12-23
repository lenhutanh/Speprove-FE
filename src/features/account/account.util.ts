import type { ProfileFormValues } from '@/features/account/account.schema'
import type { UpdateProfileType } from '@/features/account/account.type'
import type { UserResType } from '@/types'
import { CLEAR_BAND_VALUE, ISO_DATE_PATTERN } from './account.constants'

const MS_PER_DAY = 86_400_000

const startOfLocalDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const parseIsoDate = (
  iso: string | null | undefined,
): Date | undefined => {
  if (!iso || !ISO_DATE_PATTERN.test(iso)) return undefined
  const [year, month, day] = iso.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return undefined
  }
  return parsed
}

export const toIsoDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const daysUntilExam = (
  iso: string | null | undefined,
  now = new Date(),
): number | null => {
  const exam = parseIsoDate(iso)
  if (!exam) return null
  const diff = Math.round(
    (startOfLocalDay(exam).getTime() - startOfLocalDay(now).getTime()) /
      MS_PER_DAY,
  )
  return diff >= 0 ? diff : null
}

export const normalizePhone = (value: string): string | null => {
  const compact = value.replace(/\s+/g, '')
  return compact === '' ? null : compact
}

export const buildProfileChanges = (
  values: ProfileFormValues,
  user: Pick<
    UserResType,
    'fullName' | 'phone' | 'targetBand' | 'examDate'
  > | null,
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

  const nextBand =
    values.targetBand === CLEAR_BAND_VALUE ? null : Number(values.targetBand)
  if (nextBand !== (user?.targetBand ?? null)) {
    changes.targetBand = nextBand
  }

  if (values.examDate !== (user?.examDate ?? null)) {
    changes.examDate = values.examDate
  }

  return changes
}
