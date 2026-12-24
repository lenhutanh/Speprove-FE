import { BandScore } from '@/components/shared/band-score'
import {
  CRITERIA,
  CRITERION_LABELS,
  type Criterion,
} from '@/features/learning-path/learning-path.constants'
import { ArrowRight } from 'lucide-react'

export type ComparedScores = Partial<
  Record<Criterion | 'overall', number | null>
>

function titleOf(change: number): string {
  if (change === 0) return 'Lần này bằng điểm lần trước'
  const size = Math.abs(change).toFixed(1)
  return change > 0
    ? `Lần này hơn lần trước ${size} band`
    : `Lần này thấp hơn lần trước ${size} band`
}

interface RedoComparisonProps {
  first: ComparedScores
  latest: ComparedScores
}

/** Two answers to the same question, side by side. */
export default function RedoComparison({ first, latest }: RedoComparisonProps) {
  const changeOf = (key: Criterion | 'overall') =>
    (latest[key] ?? 0) - (first[key] ?? 0)
  const best = CRITERIA.toSorted((a, b) => changeOf(b) - changeOf(a))[0]

  return (
    <section className='bg-mint text-mint-foreground space-y-3 rounded-xl p-4'>
      <div>
        <h3 className='text-lg font-bold'>{titleOf(changeOf('overall'))}</h3>
        {changeOf(best) > 0 && (
          <p className='text-[15px]'>
            {CRITERION_LABELS[best]} tăng nhiều nhất, từ{' '}
            {first[best]?.toFixed(1)} lên {latest[best]?.toFixed(1)}.
          </p>
        )}
      </div>
      <dl className='bg-card text-foreground divide-y rounded-lg px-4'>
        {(['overall', ...CRITERIA] as const).map((key) => (
          <div key={key} className='flex items-center gap-2 py-2'>
            <dt className='flex-1 text-[15px]'>
              {key === 'overall' ? 'Cả câu' : CRITERION_LABELS[key]}
            </dt>
            <dd className='flex items-center gap-2'>
              <BandScore value={first[key]} />
              <ArrowRight
                className='text-muted-foreground size-4'
                aria-label='thành'
              />
              <BandScore value={latest[key]} className='text-lg' />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
