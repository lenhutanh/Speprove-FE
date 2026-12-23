import { DEFAULT_PAGE_SIZE } from '@/constants'
import { PAYMENT_STATUS } from '@/features/billing/payment.constants'
import type {
  AdminPaymentListQuery,
  PaymentSummaryQuery,
} from '@/features/billing/payment.type'
import { useQueryParams } from '@/hooks'
import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'

const DAY = /^\d{4}-\d{2}-\d{2}$/
const DAY_START = 'T00:00:00.000'
const DAY_END = 'T23:59:59.999'

const toDay = (date?: Date) => (date ? format(date, 'yyyy-MM-dd') : null)

const toInstant = (day: string | undefined, time: string) => {
  if (!day || !DAY.test(day)) return undefined
  const date = new Date(`${day}${time}`)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export const usePaymentFilters = () => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const from = toInstant(paramsObj.from, DAY_START)
  const to = toInstant(paramsObj.to, DAY_END)
  const status = Object.values(PAYMENT_STATUS).find(
    (item) => item === paramsObj.status,
  )
  const page = Number(paramsObj.page)

  const summaryQuery: PaymentSummaryQuery = { search, from, to }
  const query: AdminPaymentListQuery = {
    ...summaryQuery,
    status,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    limit: DEFAULT_PAGE_SIZE,
  }

  return {
    query,
    summaryQuery,
    range: {
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    },
    isRangeInvalid: Boolean(from && to && from > to),
    hasFilter: Boolean(search || status || from || to),
    setStatus: (value: string | null) =>
      setQueryParams({ status: value }, { replace: true }),
    setRange: (range: Partial<DateRange>) =>
      setQueryParams(
        { from: toDay(range.from), to: toDay(range.to) },
        { replace: true },
      ),
  }
}
