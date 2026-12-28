'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { AppPagination } from '@/components/shared/pagination'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  CRITERION_NAMES,
  HISTORY_PAGE_SIZE,
  SESSION_STATE,
} from '@/features/learning-path/learning-path.constants'
import { usePathWeeksQuery } from '@/features/learning-path/learning-path.query'
import type { HistoryWeek } from '@/features/learning-path/learning-path.type'
import AttemptDetailDialog from '@/features/practice/components/attempt-detail/attempt-detail-dialog'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { parseIsoDate } from '@/utils'
import { format } from 'date-fns'
import { NotebookPen } from 'lucide-react'
import { useState } from 'react'
import DiarySession, { type OpenedAnswer } from './diary-session'

const shortDate = (iso: string) => {
  const day = parseIsoDate(iso)
  return day ? format(day, 'dd/MM') : ''
}

function WeekTitle({ week }: { week: HistoryWeek }) {
  const { number, startDate, endDate, sessions, focus } = week
  const done = sessions.filter(({ state }) => state === SESSION_STATE.DONE)
  const name = number === null ? 'Tuần làm quen' : `Tuần ${number}`

  return (
    <span className='text-lg font-bold'>
      {name}, {shortDate(startDate)} đến {shortDate(endDate)}{' '}
      <span className='text-muted-foreground text-[15px] font-normal'>
        ({done.length} trên {sessions.length} buổi
        {focus?.criterion &&
          `, tập trung vào ${CRITERION_NAMES[focus.criterion]}`}
        )
      </span>
    </span>
  )
}

export default function PathDiary() {
  const [page, setPage] = useState(1)
  const [answer, setAnswer] = useState<OpenedAnswer | null>(null)
  const { data, isError, refetch } = usePathWeeksQuery({
    page,
    limit: HISTORY_PAGE_SIZE,
  })
  const weeks = data?.data

  if (isError && !weeks) {
    return (
      <ErrorState
        title='Chưa tải được nhật ký'
        onRetry={() => void refetch()}
      />
    )
  }
  if (!weeks) return <Skeleton className='h-80 rounded-xl' />
  if (weeks.length === 0) {
    return (
      <EmptyState
        icon={<NotebookPen />}
        title='Nhật ký còn trống'
        description='Mỗi tuần học của bạn sẽ được ghi lại ở đây.'
        action={
          <Button asChild size='touch'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
        }
      />
    )
  }

  return (
    <div className='grid gap-4'>
      <Accordion
        key={page}
        type='multiple'
        defaultValue={[weeks[0].id]}
        className='grid gap-4'
      >
        {weeks.map((week) => (
          <AccordionItem
            key={week.id}
            value={week.id}
            className='bg-card rounded-xl border px-4 last:border-b sm:px-6'
          >
            <AccordionTrigger className='items-center'>
              <WeekTitle week={week} />
            </AccordionTrigger>
            <AccordionContent className='pb-1.5'>
              <ol>
                {week.sessions.map((session) => (
                  <DiarySession
                    key={session.order}
                    session={session}
                    focus={week.focus?.criterion ?? undefined}
                    onOpenAnswer={setAnswer}
                  />
                ))}
              </ol>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <AppPagination meta={data.meta} onPageChange={setPage} />
      <AttemptDetailDialog
        attemptId={answer?.attemptId ?? null}
        title={answer?.question ?? ''}
        onClose={() => setAnswer(null)}
      />
    </div>
  )
}
