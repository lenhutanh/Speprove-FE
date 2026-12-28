import {
  DAY_STATE,
  type DayState,
} from '@/features/learning-path/learning-path.constants'
import type {
  PathStop,
  PathWeek,
} from '@/features/learning-path/learning-path.type'
import {
  dayInSentence,
  sessionName,
  weekdayInSentence,
  weekdayName,
} from '@/features/learning-path/learning-path.util'
import { toIsoDate } from '@/utils'
import { cn } from 'cn'

const DAY_CLASS: Record<DayState, string> = {
  DONE: 'bg-mint-strong text-mint-foreground',
  NEXT: 'shadow-[inset_0_0_0_2px_var(--primary-ink)]',
  WAITING: 'shadow-[inset_0_0_0_1px_var(--input)]',
}

function dayNote(date: string, state: DayState, today: string): string {
  if (state === DAY_STATE.DONE) return 'Xong'
  if (date === today) return 'Hôm nay'
  return date < today ? 'Đang chờ' : 'Sắp tới'
}

function weekNote(week: PathWeek, name: string, today: string) {
  const next = week.days.find((day) => day.state === DAY_STATE.NEXT)
  // A week begins on the weekday the path began, which can be any day
  if (!next) {
    return `Bạn đã học đủ tuần này. Tuần mới bắt đầu vào ${weekdayInSentence(week.endDate, 1)}.`
  }
  const waits = `${name} vẫn chờ bạn tới hết ${weekdayInSentence(week.endDate)}.`
  if (next.date > today) {
    return `${name} hẹn bạn ${dayInSentence(next.date)}. Rảnh sớm hơn thì học trước cũng được.`
  }
  return next.date === today && today < week.endDate
    ? `Hôm nay bận thì để hôm khác. ${waits}`
    : waits
}

interface WeekCardProps {
  week: PathWeek
  /** The next session */
  next: PathStop | undefined
}

export default function WeekCard({ week, next }: WeekCardProps) {
  const today = toIsoDate(new Date())
  const name = next
    ? sessionName({ ...next, order: next.number })
    : 'Buổi tiếp theo'

  return (
    <section className='bg-card space-y-4 rounded-xl border px-6 py-5.5'>
      <div className='flex items-baseline justify-between'>
        <h2 className='text-lg font-bold'>Tuần này</h2>
        <span className='text-muted-foreground text-sm'>
          {week.sessionsDone} trên {week.sessionsPlanned} buổi
        </span>
      </div>
      <ul className='grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-2.5'>
        {week.days.map(({ date, state }) => (
          <li
            key={date}
            className={cn(
              'rounded-xl px-1.5 py-3 text-center text-sm',
              DAY_CLASS[state],
            )}
          >
            <strong className='block'>{weekdayName(date)}</strong>
            {dayNote(date, state, today)}
          </li>
        ))}
      </ul>
      <p className='text-muted-foreground text-sm'>
        {weekNote(week, name, today)}
      </p>
    </section>
  )
}
