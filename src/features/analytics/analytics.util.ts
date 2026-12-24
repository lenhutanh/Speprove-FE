import type {
  Compared,
  ComparedBand,
  ComparedShare,
} from '@/features/analytics/analytics.type'
import { formatNumber } from '@/utils'

/** A difference in words, such as "Tăng 12%". */
export type Change = { value: number; text: string }

const describeChange = (
  value: number,
  format: (amount: number) => string,
): Change => {
  if (value === 0) return { value: 0, text: 'Như cũ' }
  return {
    value,
    text: `${value > 0 ? 'Tăng' : 'Giảm'} ${format(Math.abs(value))}`,
  }
}

export const percentChange = ({ current, previous }: Compared) =>
  previous === 0
    ? null
    : describeChange(
        Math.round(((current - previous) / previous) * 100),
        (amount) => `${formatNumber(amount)}%`,
      )

export const pointChange = ({ current, previous }: ComparedShare) =>
  current === null || previous === null
    ? null
    : describeChange(
        Math.round((current - previous) * 100),
        (amount) => `${amount} điểm`,
      )

export const bandChange = ({ current, previous }: ComparedBand) =>
  current === null || previous === null
    ? null
    : describeChange(Math.round((current - previous) * 10) / 10, (amount) =>
        amount.toFixed(1),
      )

export const formatShare = (share: number | null) =>
  share === null ? 'Chưa có' : `${Math.round(share * 100)}%`

const MONEY_UNITS = [
  { name: 'tỉ đồng', value: 1_000_000_000 },
  { name: 'triệu đồng', value: 1_000_000 },
  { name: 'nghìn đồng', value: 1_000 },
]

/** One unit for a whole chart. It grows late, so that a low day beside a high one is still a readable number. */
export const moneyUnitOf = (highest: number) =>
  MONEY_UNITS.find(({ value }) => highest >= value * 10) ??
  MONEY_UNITS[MONEY_UNITS.length - 1]

export type MoneyUnit = ReturnType<typeof moneyUnitOf>

export const formatInUnit = (amount: number, { value }: MoneyUnit) => {
  const count = amount / value
  return formatNumber(
    Number(count < 1 ? count.toPrecision(2) : count.toFixed(1)),
  )
}
