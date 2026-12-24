'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ChoiceSelect } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { PERMISSION } from '@/constants/permission'
import {
  STATS_DAYS,
  type StatsDays,
} from '@/features/analytics/analytics.constants'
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
import { usePermission } from '@/hooks'
import { formatNumber, formatVnd } from '@/utils'
import { LayoutDashboard } from 'lucide-react'
import { AttentionCard } from './attention-card'
import { RecentPayments } from './recent-payments'
import { StatCard } from './stat-card'
import { StatsToolbar } from './stats-toolbar'
import { TrendBlock } from './trend-block'

const DAYS_OPTIONS = STATS_DAYS.map((days) => ({
  value: String(days),
  label: `${days} ngày qua`,
}))

export function DashboardView() {
  const { can } = usePermission()
  const { days, setDays } = useAnalyticsParams()

  const canReadPayments = can(PERMISSION.PAYMENT.LIST)
  const canReadAccounts = can(PERMISSION.ACCOUNT.LIST)
  const canReadAttempts = can(PERMISSION.ATTEMPT.LIST)
  const canReadForecasts = can(PERMISSION.FORECAST.LIST)

  const payment = usePaymentStatsQuery({ days }, canReadPayments)
  const account = useAccountStatsQuery({ days }, canReadAccounts)
  const attempt = useAttemptStatsQuery({ days }, canReadAttempts)

  const hasChart = canReadPayments || canReadAttempts

  if (!hasChart && !canReadAccounts && !canReadForecasts) {
    return (
      <div className='space-y-5'>
        <PageHeader title='Dashboard' />
        <EmptyState
          icon={<LayoutDashboard />}
          title='Chào mừng bạn đến trang quản trị'
          description='Chọn một mục trong menu để bắt đầu.'
          className='border-solid'
        />
      </div>
    )
  }

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Dashboard'
        description={`Tính cả hôm nay, so với ${days} ngày trước đó.`}
        actions={
          <StatsToolbar results={[payment, account, attempt]}>
            <ChoiceSelect
              label='Khoảng thời gian'
              options={DAYS_OPTIONS}
              value={String(days)}
              onChange={(value) => setDays(Number(value) as StatsDays)}
              className='w-40'
            />
          </StatsToolbar>
        }
      />

      <div className='grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4'>
        {canReadPayments && (
          <StatCard
            label='Doanh thu'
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
              label='Người đã luyện'
              result={attempt}
              read={({ learners }) => ({
                value: formatNumber(learners.current),
                change: percentChange(learners),
              })}
            />
            <StatCard
              label='Quay lại học'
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
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-5'>
          <TrendBlock
            payment={canReadPayments ? payment : undefined}
            attempt={canReadAttempts ? attempt : undefined}
            className='lg:col-span-3'
          />
          <div className='min-w-0 lg:col-span-2'>
            <AttentionCard days={days} />
          </div>
        </div>
      )}

      {canReadPayments && <RecentPayments />}
    </div>
  )
}
