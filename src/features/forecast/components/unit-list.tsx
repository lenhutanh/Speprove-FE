import type { SetUnit } from '@/features/forecast/use-set-units'
import type { PracticeSummary } from '@/features/practice/attempt.type'
import { cn } from 'cn'
import { Check, ChevronRight } from 'lucide-react'

type UnitMark = PracticeSummary['units'][number]

interface UnitListProps {
  units: SetUnit[]
  marks: ReadonlyMap<string, UnitMark>
  selectedId?: string
  isFiltered: boolean
  isCueCard: boolean
  onSelect: (id: string) => void
  className?: string
}

export function UnitList({
  units,
  marks,
  selectedId,
  isFiltered,
  isCueCard,
  onSelect,
  className,
}: UnitListProps) {
  const noun = isCueCard ? 'cue card' : 'chủ đề'

  return (
    <section
      aria-label={isCueCard ? 'Cue card' : 'Chủ đề'}
      className={cn('bg-card rounded-xl border p-3', className)}
    >
      {units.length === 0 && (
        <p className='text-muted-foreground p-3.5'>
          {isFiltered
            ? `Không có ${noun} nào khớp với lựa chọn của bạn.`
            : `Bộ đề này chưa có ${noun} nào.`}
        </p>
      )}
      <ul className='space-y-1'>
        {units.map(({ id, unitId, name }) => (
          <li key={id}>
            <button
              type='button'
              aria-current={id === selectedId || undefined}
              onClick={() => onSelect(id)}
              className={cn(
                'focus-visible:ring-ring/50 flex min-h-13 w-full items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left font-medium transition-colors outline-none focus-visible:ring-[3px]',
                id === selectedId
                  ? 'lg:bg-mint-strong lg:text-mint-foreground max-lg:hover:bg-accent lg:font-bold'
                  : 'hover:bg-accent',
              )}
            >
              <span lang='en' className='min-w-0 flex-1'>
                {name}
              </span>
              <PracticedMark mark={marks.get(unitId)} />
              <ChevronRight
                aria-hidden
                className='text-muted-foreground size-4.5 lg:hidden'
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PracticedMark({ mark }: { mark?: UnitMark }) {
  if (!mark?.practiced) return null
  const isDone = mark.practiced === mark.total

  return (
    <span
      role='img'
      aria-label={`Đã luyện ${mark.practiced} trên ${mark.total} câu`}
      className={cn(
        'flex shrink-0 items-center gap-1.5 text-sm tabular-nums',
        isDone
          ? 'text-mint-foreground font-semibold'
          : 'text-muted-foreground font-medium',
      )}
    >
      {isDone && <Check className='size-4' strokeWidth={3} />}
      {mark.practiced}/{mark.total}
    </span>
  )
}
