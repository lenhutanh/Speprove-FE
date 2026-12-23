'use client'

import { PageHeader } from '@/components/shared/page-header'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FORECAST_STATUS } from '@/constants'
import {
  useContentStatsQuery,
  useLearnerOverviewQuery,
  useMockTestStatsQuery,
} from '@/features/analytics/analytics.query'
import type {
  ForecastOption,
  LearnerOverview,
} from '@/features/analytics/analytics.type'
import {
  formatBand,
  formatBandDelta,
} from '@/features/analytics/analytics.util'
import { useAnalyticsParams } from '@/features/analytics/hooks/use-analytics-params'
import { formatNumber } from '@/utils'
import { ContentSection } from './content-section'
import { CriteriaStrip } from './criteria-strip'
import { LevelChart } from './level-chart'
import { MockResultTable } from './mock-result-table'
import { StatsBlock } from './stats-block'
import { StatsToolbar } from './stats-toolbar'

const hasNoLearner = (rows: { learners: number }[]) =>
  rows.every(({ learners }) => learners === 0)

const defaultForecastOf = (forecasts: ForecastOption[]) =>
  forecasts.find((item) => item.status === FORECAST_STATUS.PUBLISHED) ??
  forecasts[0]

const formatLevelDescription = (data?: LearnerOverview) => {
  if (!data) return 'Theo band trung bình của mỗi người trong forecast'
  const total = data.levels.reduce((sum, { learners }) => sum + learners, 0)
  if (total === 0) return 'Theo band trung bình của mỗi người trong forecast'

  const parts = [`${formatNumber(total)} người học có điểm`]
  if (data.average.current !== null) {
    const delta = formatBandDelta(data.average.current, data.average.previous)
    const diff =
      delta && data.previous
        ? ` (${delta} so với Q${data.previous.quarter}/${data.previous.year})`
        : ''
    parts.unshift(`TB ${formatBand(data.average.current)}${diff}`)
  }
  return parts.join(' · ')
}

export function AnalyticsView() {
  const { forecastId, part, setForecastId } = useAnalyticsParams()

  const overview = useLearnerOverviewQuery({ forecastId })
  const mockTests = useMockTestStatsQuery({ forecastId })
  const content = useContentStatsQuery({ forecastId, part })

  const overviewData = overview.data?.data
  const forecasts = overviewData?.forecasts ?? []
  const defaultForecast = defaultForecastOf(forecasts)
  const selectedId = overviewData?.forecast?.id ?? forecastId

  const forecastFilter =
    forecasts.length > 0 ? (
      <Select
        value={selectedId}
        onValueChange={(next) =>
          setForecastId(next === defaultForecast?.id ? null : next)
        }
      >
        <SelectTrigger
          size='sm'
          aria-label='Chọn forecast'
          className='min-w-44'
        >
          <SelectValue placeholder='Chọn forecast' />
        </SelectTrigger>
        <SelectContent>
          {forecasts.map((item) => (
            <SelectItem key={item.id} value={item.id}>
              Quý {item.quarter}/{item.year}
              {item.status === FORECAST_STATUS.PUBLISHED ? ' (Đang mở)' : ''}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : null

  return (
    <div className='space-y-6'>
      <PageHeader
        title='Phân tích học tập'
        description='Trình độ người học, tình trạng thi thử và hiệu quả nội dung theo từng forecast.'
        actions={
          <StatsToolbar
            results={[overview, mockTests, content]}
            filter={forecastFilter}
          />
        }
      />

      <div className='grid grid-cols-1 gap-4 xl:grid-cols-2'>
        <StatsBlock
          title='Trình độ người học'
          description={formatLevelDescription(overviewData)}
          className='min-w-0'
          result={overview}
          isEmpty={({ levels }) => hasNoLearner(levels)}
          emptyText='Chưa có lượt nào được chấm trong forecast này'
        >
          {({ levels }) => <LevelChart levels={levels} />}
        </StatsBlock>

        <StatsBlock
          title='Kết quả thi thử'
          description='Bỏ dở là chưa nộp sau 24 giờ. Bài đang làm hoặc đang chấm chưa được tính vào tỷ lệ.'
          className='min-w-0'
          result={mockTests}
          isEmpty={(rows) => rows.every(({ tests }) => tests === 0)}
          emptyText='Chưa có bài thi thử nào trong forecast này'
        >
          {(rows) => <MockResultTable rows={rows} />}
        </StatsBlock>
      </div>

      <CriteriaStrip result={overview} />

      <ContentSection forecast={overviewData?.forecast} content={content} />
    </div>
  )
}
