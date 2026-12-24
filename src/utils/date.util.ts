import { differenceInCalendarDays, format } from 'date-fns'

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** A calendar day ("2027-09-12") as local midnight, so no time zone moves it. */
export function parseIsoDate(iso: string | null | undefined): Date | undefined {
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

export function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function formatDate(
  value?: string | Date | null,
  locale = 'vi-VN',
): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(locale)
}

export function formatDateRange(
  from?: string | Date | null,
  to?: string | Date | null,
  locale = 'vi-VN',
): string | null {
  const fromStr = formatDate(from, locale)
  const toStr = formatDate(to, locale)
  if (!fromStr || !toStr) return null
  return `${fromStr} – ${toStr}`
}

export function formatDateTime(
  value?: string | Date | null,
  locale = 'vi-VN',
): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })
}

/** "Hôm nay, 10:20", "Hôm qua, 20:05", then the date. */
export function formatMoment(value: string | Date, now = new Date()): string {
  const date = new Date(value)
  const days = differenceInCalendarDays(now, date)
  const time = format(date, 'HH:mm')
  if (days === 0) return `Hôm nay, ${time}`
  if (days === 1) return `Hôm qua, ${time}`
  return `${format(date, 'dd/MM/yyyy')}, ${time}`
}
