import { PERMISSION } from '@/constants/permission'
import {
  DEFAULT_STATS_DAYS,
  type StatsDays,
} from '@/features/analytics/analytics.constants'
import {
  useAttemptStatsQuery,
  usePaymentStatsQuery,
} from '@/features/analytics/analytics.query'
import { PAYMENT_STATUS } from '@/features/billing/payment.constants'
import { FORECAST_PERIOD_STATUS } from '@/features/forecast/forecast.constants'
import { useForecastPeriodStatusQuery } from '@/features/forecast/forecast.queries'
import { quarterTitle } from '@/features/forecast/forecast.util'
import { usePermission } from '@/hooks'
import route from '@/routes'

export interface AttentionItem {
  id: 'payment' | 'attempt' | 'forecast'
  title: string
  note: string
  /** Where to handle it; without one the system already did */
  href?: string
  /** What the link does, in a word */
  action?: string
}

/** What waits for the staff member now, only from the areas they may read. */
export function useAttentionItems(days: StatsDays = DEFAULT_STATS_DAYS) {
  const { can } = usePermission()
  const payment = usePaymentStatsQuery({ days }, can(PERMISSION.PAYMENT.LIST))
  const attempt = useAttemptStatsQuery({ days }, can(PERMISSION.ATTEMPT.LIST))
  const forecast = useForecastPeriodStatusQuery(can(PERMISSION.FORECAST.LIST))

  const overdue = payment.data?.data.overdue ?? 0
  const failed = attempt.data?.data.failed ?? 0
  const period = forecast.data?.data

  const items: AttentionItem[] = []
  if (overdue > 0) {
    items.push({
      id: 'payment',
      title: `${overdue} giao dịch đang chờ quá lâu`,
      note: 'Hết hạn hơn 1 giờ mà chưa có kết quả',
      href: `${route.adminPayments}?status=${PAYMENT_STATUS.PENDING}`,
      action: 'Kiểm tra',
    })
  }
  if (failed > 0) {
    items.push({
      id: 'attempt',
      title: `${failed} lượt chấm bị lỗi`,
      note: `Trong ${days} ngày qua, credit đã tự hoàn cho người học`,
    })
  }
  if (period && period.status !== FORECAST_PERIOD_STATUS.CURRENT) {
    items.push({
      id: 'forecast',
      title: `${quarterTitle(period.current)} chưa xuất bản`,
      note: period.published
        ? `Người học đang dùng ${quarterTitle(period.published)}`
        : 'Người học chưa có bộ đề nào để luyện',
      href: route.adminForecasts,
      action: 'Mở',
    })
  }

  const queries = [payment, attempt, forecast]
  const failedQueries = queries.filter((query) => query.isError)

  return {
    items,
    isLoading: queries.some((query) => query.isLoading),
    isError: failedQueries.length > 0,
    retry: () => failedQueries.forEach((query) => void query.refetch()),
  }
}
