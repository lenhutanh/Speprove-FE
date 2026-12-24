'use client'

import { ChoiceSelect } from '@/components/shared/filter-bar'
import { PageHeader } from '@/components/shared/page-header'
import { FORECAST_STATUS } from '@/constants'
import {
  useContentStatsQuery,
  useLearnerOverviewQuery,
  useMockTestStatsQuery,
} from '@/features/analytics/analytics.query'
import type { LearnerOverview } from '@/features/analytics/analytics.type'
import { bandChange } from '@/features/analytics/analytics.util'
import { useAnalyticsParams } from '@/features/analytics/hooks/use-analytics-params'
import { quarterTitle } from '@/features/forecast/forecast.util'
import { formatNumber } from '@/utils'
import { ContentBlock } from './content-block'
import { CriteriaBars } from './criteria-bars'
import { LevelChart } from './level-chart'
import { MockResultTable } from './mock-result-table'
import { StatsBlock } from './stats-block'
import { StatsToolbar } from './stats-toolbar'

const NO_SCORE = 'Chưa có lượt nào được chấm trong bộ đề này'

const describeLevels = ({ levels, average, previous }: LearnerOverview) => {
  const { current } = average
  if (current === null) return undefined
  const learners = levels.reduce((sum, level) => sum + level.learners, 0)
  const change = bandChange(average)
  const comparison =
    change && previous
      ? `, ${change.value === 0 ? 'bằng' : `${change.text.toLowerCase()} so với`} ${quarterTitle(previous)}`
      : ''
  return `${formatNumber(learners)} người có điểm. Trung bình ${current.toFixed(1)}${comparison}.`
}

export function AnalyticsView() {
  const { forecastId, part, setForecastId } = useAnalyticsParams()

  const overview = useLearnerOverviewQuery({ forecastId })
  const mockTests = useMockTestStatsQuery({ forecastId })
  const content = useContentStatsQuery({ forecastId, part })

  const data = overview.data?.data
  const forecasts = data?.forecasts ?? []
  const defaultForecast =
    forecasts.find(({ status }) => status === FORECAST_STATUS.PUBLISHED) ??
    forecasts[0]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Phân tích học tập'
        description='Trình độ người học và nội dung nào đang được luyện.'
        actions={
          <StatsToolbar results={[overview, mockTests, content]}>
            {forecasts.length > 0 && (
              <ChoiceSelect
                label='Bộ đề'
                options={forecasts.map((forecast) => ({
                  value: forecast.id,
                  label: quarterTitle(forecast),
                }))}
                value={data?.forecast?.id ?? forecastId}
                onChange={(id) =>
                  setForecastId(id === defaultForecast?.id ? null : id)
                }
                className='w-40'
              />
            )}
          </StatsToolbar>
        }
      />

      <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
        <StatsBlock
          title='Người học theo band trung bình'
          description={data && describeLevels(data)}
          result={overview}
          isEmpty={({ levels }) =>
            levels.every(({ learners }) => learners === 0)
          }
          emptyText={NO_SCORE}
        >
          {({ levels }) => <LevelChart levels={levels} />}
        </StatsBlock>
        <StatsBlock
          title='Điểm trung bình bốn tiêu chí'
          description={
            data?.previous && `So với ${quarterTitle(data.previous)}`
          }
          result={overview}
          isEmpty={({ average }) => average.current === null}
          emptyText={NO_SCORE}
        >
          {({ criteria }) => <CriteriaBars criteria={criteria} />}
        </StatsBlock>
      </div>

      <StatsBlock
        title='Kết quả thi thử'
        description='Bỏ dở là quá 24 giờ mà chưa nộp.'
        isTable
        result={mockTests}
        isEmpty={(rows) => rows.every(({ tests }) => tests === 0)}
        emptyText='Chưa có bài thi thử nào trong bộ đề này'
      >
        {(rows) => <MockResultTable rows={rows} />}
      </StatsBlock>

      <ContentBlock result={content} />
    </div>
  )
}
