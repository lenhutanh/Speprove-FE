'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { PERMISSION } from '@/constants/permission'
import {
  useAccountStatsQuery,
  useAttemptStatsQuery,
  usePaymentStatsQuery,
} from '@/features/analytics/analytics.query'
import {
  formatShare,
  percentChange,
  pointChange,
} from '@/features/analytics/analytics.util'
import { useAnalyticsParams } from '@/features/analytics/hooks/use-analytics-params'
import { useForecastPeriodStatusQuery } from '@/features/forecast/forecast.queries'
import { usePermission } from '@/hooks'
import { formatNumber, formatVnd } from '@/utils'
import { LayoutDashboard } from 'lucide-react'
import { AttentionCard } from './attention-card'
import { RecentPayments } from './recent-payments'
import { StatCard } from './stat-card'
import { StatsToolbar } from './stats-toolbar'
import { TrendCard } from './trend-card'

export function DashboardView() {
  const { can } = usePermission()
  const { days } = useAnalyticsParams()

  const canReadPayments = can(PERMISSION.PAYMENT.LIST)
  const canReadAccounts = can(PERMISSION.ACCOUNT.LIST)
  const canReadAttempts = can(PERMISSION.ATTEMPT.LIST)
  const canReadForecasts = can(PERMISSION.FORECAST.LIST)

  const payment = usePaymentStatsQuery({ days }, canReadPayments)
  const account = useAccountStatsQuery({ days }, canReadAccounts)
  const attempt = useAttemptStatsQuery({ days }, canReadAttempts)
  const forecast = useForecastPeriodStatusQuery(canReadForecasts)

  const hasChart = canReadPayments || canReadAttempts

  if (!hasChart && !canReadAccounts && !canReadForecasts) {
    return (
      <div className='space-y-6'>
        <PageHeader title='Dashboard' />
        <EmptyState
          icon={<LayoutDashboard />}
          title='Chào mừng bạn đến trang quản trị'
          description='Chọn một mục trong menu để bắt đầu.'
        />
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Dashboard'
        description='Tình hình kinh doanh và học tập so với kỳ trước.'
        actions={
          <StatsToolbar results={[payment, account, attempt, forecast]} />
        }
      />

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {canReadPayments && (
          <StatCard
            label='Doanh thu'
            days={days}
            result={payment}
            read={({ revenue }) => ({
              value: formatVnd(revenue.current),
              change: percentChange(revenue),
            })}
          />
        )}
        {canReadAccounts && (
          <StatCard
            label='Tài khoản mới'
            days={days}
            result={account}
            read={({ created }) => ({
              value: formatNumber(created.current),
              change: percentChange(created),
            })}
          />
        )}
        {canReadAttempts && (
          <>
            <StatCard
              label='Người học'
              days={days}
              result={attempt}
              read={({ learners }) => ({
                value: formatNumber(learners.current),
                change: percentChange(learners),
              })}
            />
            <StatCard
              label='Tỷ lệ quay lại'
              days={days}
              result={attempt}
              read={({ returnRate }) => ({
                value: formatShare(returnRate.current),
                change: pointChange(returnRate),
              })}
            />
          </>
        )}
      </div>

      {(hasChart || canReadForecasts) && (
        <div className='grid grid-cols-1 gap-4 xl:grid-cols-3'>
          <TrendCard
            days={days}
            payment={canReadPayments ? payment : undefined}
            attempt={canReadAttempts ? attempt : undefined}
          />
          <AttentionCard
            payment={canReadPayments ? payment : undefined}
            attempt={canReadAttempts ? attempt : undefined}
            forecast={canReadForecasts ? forecast : undefined}
          />
        </div>
      )}

      {canReadPayments && <RecentPayments />}
    </div>
  )
}
