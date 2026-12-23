import type {
  Compared,
  ComparedShare,
} from '@/features/analytics/analytics.type'
import { formatNumber } from '@/utils'

export type Change = { value: number; text: string }

const toChange = (value: number, unit: string): Change => {
  const rounded = Math.round(value) || 0
  const sign = rounded > 0 ? '+' : ''
  return { value: rounded, text: `${sign}${formatNumber(rounded)}${unit}` }
}

export const percentChange = ({ current, previous }: Compared) =>
  previous === 0 ? null : toChange(((current - previous) / previous) * 100, '%')

export const pointChange = ({ current, previous }: ComparedShare) =>
  current === null || previous === null
    ? null
    : toChange((current - previous) * 100, ' điểm')

export const formatShare = (share: number | null) =>
  share === null ? '-' : `${Math.round(share * 100)}%`

export const formatBand = (band: number | null) =>
  band === null ? '-' : band.toFixed(1)

export const formatBandDelta = (
  band: number | null,
  average: number | null,
): string | null => {
  if (band === null || average === null) return null
  const diff = Math.round((band - average) * 10) / 10
  if (diff === 0) return null
  return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}`
}
