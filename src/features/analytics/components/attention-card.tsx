'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { StatsResult } from '@/features/analytics/analytics.query'
import type {
  AttemptStats,
  PaymentStats,
} from '@/features/analytics/analytics.type'
import { PAYMENT_STATUS } from '@/features/billing/payment.constants'
import { FORECAST_PERIOD_STATUS } from '@/features/forecast/forecast.constants'
import type {
  ForecastPeriod,
  ForecastPeriodStatus,
} from '@/features/forecast/forecast.types'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { formatNumber } from '@/utils'
import { cn } from 'cn'
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

const formatPeriod = ({ quarter, year }: ForecastPeriod) =>
  `Quý ${quarter}/${year}`

const describeForecast = (period?: ForecastPeriodStatus) => {
  if (!period) return { label: 'Forecast', hint: 'Đề người học đang dùng' }
  const { status, current, published } = period
  if (!published) {
    return {
      label: `Forecast ${formatPeriod(current)}`,
      hint: 'Chưa có đề nào đang mở, người học không tạo được bài thi thử',
    }
  }
  return status === FORECAST_PERIOD_STATUS.OUTDATED
    ? {
        label: `Forecast ${formatPeriod(current)}`,
        hint: `Người học đang dùng đề ${formatPeriod(published)}`,
      }
    : {
        label: `Forecast ${formatPeriod(published)}`,
        hint: 'Đề người học đang dùng',
      }
}

interface AttentionRowProps<T> {
  label: string
  hint: string
  href?: string
  result: StatsResult<T>
  children: (data: T) => ReactNode
}

function AttentionRow<T>({
  label,
  hint,
  href,
  result,
  children,
}: AttentionRowProps<T>) {
  const renderValue = () => {
    if (result.isError) {
      return (
        <Button variant='outline' size='sm' onClick={() => result.refetch()}>
          Thử lại
        </Button>
      )
    }
    if (!result.data) return <Skeleton className='h-6 w-10' />
    return children(result.data.data)
  }

  return (
    <li className='flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0'>
      <div className='space-y-0.5'>
        {href ? (
          <Link
            href={href}
            className='hover:text-muted-foreground inline-flex items-center gap-1 text-sm font-medium transition-colors'
          >
            {label}
            <ChevronRight className='size-4' />
          </Link>
        ) : (
          <p className='text-sm font-medium'>{label}</p>
        )}
        <p className='text-muted-foreground text-xs'>
          {result.isError ? 'Không tải được số liệu' : hint}
        </p>
      </div>
      {renderValue()}
    </li>
  )
}

function AttentionCount({ value }: { value: number }) {
  return (
    <span
      className={cn(
        'text-lg font-semibold',
        value === 0 && 'text-muted-foreground',
      )}
    >
      {formatNumber(value)}
    </span>
  )
}

interface AttentionCardProps {
  payment?: StatsResult<PaymentStats>
  attempt?: StatsResult<AttemptStats>
  forecast?: StatsResult<ForecastPeriodStatus>
}

export function AttentionCard({
  payment,
  attempt,
  forecast,
}: AttentionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cần chú ý</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className='divide-border divide-y'>
          {payment && (
            <AttentionRow
              label='Giao dịch treo'
              hint='Đã hết hạn hơn 1 giờ mà vẫn đang chờ'
              href={`${route.adminPayments}?status=${PAYMENT_STATUS.PENDING}`}
              result={payment}
            >
              {(data) => <AttentionCount value={data.overdue} />}
            </AttentionRow>
          )}
          {attempt && (
            <AttentionRow
              label='Lượt chấm lỗi'
              hint='Trong kỳ đang xem, credit đã được hoàn tự động'
              result={attempt}
            >
              {(data) => <AttentionCount value={data.failed} />}
            </AttentionRow>
          )}
          {forecast && (
            <AttentionRow
              {...describeForecast(forecast.data?.data)}
              href={route.adminForecasts}
              result={forecast}
            >
              {({ status }) =>
                status === FORECAST_PERIOD_STATUS.CURRENT ? (
                  <Badge variant='secondary'>Đang mở</Badge>
                ) : (
                  <Badge variant='destructive'>Chưa đăng</Badge>
                )
              }
            </AttentionRow>
          )}
        </ul>
      </CardContent>
    </Card>
  )
}
