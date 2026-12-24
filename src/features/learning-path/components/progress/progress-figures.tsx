import { BandScore } from '@/components/shared/band-score'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { CRITERIA } from '@/features/learning-path/learning-path.constants'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import type {
  Progress,
  ProgressWeek,
} from '@/features/learning-path/learning-path.type'
import { currentMilestone } from '@/features/learning-path/learning-path.util'
import { bandScale, trendOf } from '@/features/learning-path/progress.util'
import { LEVEL_TEST_NAMES } from '@/features/practice/mock-test.constants'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { formatDate } from '@/utils'
import { TrendingUp } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import CriterionChart from './criterion-chart'
import ProgressTable from './progress-table'

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='bg-card rounded-xl border px-6 py-5.5'>
      <h2 className='mb-2 text-lg font-bold'>{title}</h2>
      {children}
    </section>
  )
}

function SpeechFigure({
  title,
  unit,
  weeks,
  pick,
}: {
  title: string
  unit: string
  weeks: ProgressWeek[]
  pick: (week: ProgressWeek) => number | null
}) {
  const trend = trendOf(weeks, pick)

  return (
    <Card title={title}>
      <p className='text-muted-foreground text-[15px]'>
        {trend ? (
          <>
            <strong className='text-foreground text-2xl tabular-nums'>
              {Math.round(trend.last.value)}
            </strong>{' '}
            {unit}
            {trend.first.number < trend.last.number &&
              `, tuần ${trend.first.number} là ${Math.round(trend.first.value)}`}
          </>
        ) : (
          'Chưa đủ dữ liệu. Trả lời vài câu để có con số này.'
        )}
      </p>
    </Card>
  )
}

export default function ProgressFigures({ progress }: { progress: Progress }) {
  const { weeks, tests, recent } = progress
  const [isTable, setIsTable] = useState(false)
  const { data: path } = useLearningPathQuery()
  const milestone = currentMilestone(path?.data)?.band

  const values = weeks.flatMap(({ criteria }) =>
    CRITERIA.flatMap((criterion) => criteria?.[criterion] ?? []),
  )
  const scale = bandScale(milestone ? [...values, milestone] : values)

  return (
    <div className='grid gap-6'>
      {values.length === 0 ? (
        <EmptyState
          icon={<TrendingUp />}
          title='Chưa có điểm nào để xem'
          description='Trả lời vài câu, điểm trung bình mỗi tuần sẽ hiện ở đây.'
          action={
            <Button asChild size='touch'>
              <Link href={route.learningPath}>Về lộ trình</Link>
            </Button>
          }
        />
      ) : (
        <section className='bg-card grid gap-5 rounded-xl border px-4 py-5.5 sm:px-6'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <h2 className='text-lg font-bold'>
              Điểm trung bình mỗi tuần theo tiêu chí
            </h2>
            <Button
              variant='outline'
              size='touch'
              onClick={() => setIsTable(!isTable)}
            >
              {isTable ? 'Xem biểu đồ' : 'Xem dạng bảng'}
            </Button>
          </div>
          {isTable ? (
            <ProgressTable weeks={weeks} recent={recent} />
          ) : (
            <div className='grid gap-x-10 gap-y-7 lg:grid-cols-2'>
              {CRITERIA.map((criterion) => (
                <CriterionChart
                  key={criterion}
                  criterion={criterion}
                  weeks={weeks}
                  milestone={milestone}
                  scale={scale}
                />
              ))}
            </div>
          )}
        </section>
      )}
      <div className='grid gap-6 lg:grid-cols-3'>
        <SpeechFigure
          title='Tốc độ nói'
          unit='từ mỗi phút'
          weeks={weeks}
          pick={(week) => week.speechRateWpm}
        />
        <SpeechFigure
          title='Quãng ngắt'
          unit='lần mỗi phút'
          weeks={weeks}
          pick={(week) => week.pausesPerMinute}
        />
        <Card title='Các lần kiểm tra'>
          {tests.length === 0 ? (
            <p className='text-muted-foreground text-[15px]'>
              Bạn chưa làm bài kiểm tra nào.
            </p>
          ) : (
            <ul className='text-[15px]'>
              {tests.toReversed().map(({ id, kind, overall, at }) => (
                <li key={id}>
                  <Link
                    href={`${route.mockTest}/${id}`}
                    className='flex min-h-11 items-center gap-2 hover:underline'
                  >
                    <BandScore value={overall} className='text-xl' />
                    {LEVEL_TEST_NAMES[kind]}, {formatDate(at)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
