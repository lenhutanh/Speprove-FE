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
