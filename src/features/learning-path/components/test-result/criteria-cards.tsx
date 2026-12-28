import { BandScore } from '@/components/shared/band-score'
import {
  CRITERIA,
  CRITERION_LABELS,
  type Criterion,
} from '@/features/learning-path/learning-path.constants'
import type { MockTestResult } from '@/features/practice/mock-test.type'

function markOf(
  criterion: Criterion,
  result: MockTestResult,
): string | undefined {
  const scores = CRITERIA.map((item) => result[item] ?? 0)
  const [lowest, highest] = [Math.min(...scores), Math.max(...scores)]
  if (lowest === highest) return undefined
  if (result[criterion] === lowest) return 'Cần luyện trước'
  if (result[criterion] === highest) return 'Điểm mạnh'
}

export default function CriteriaCards({ result }: { result: MockTestResult }) {
  return (
    <>
      <h2 className='text-xl font-bold'>Bốn tiêu chí của bạn</h2>
      <ul className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        {CRITERIA.map((criterion) => (
          <li
            key={criterion}
            className='bg-card flex flex-col items-start gap-1.5 rounded-xl border px-4.5 py-4'
          >
            <span className='text-[15px]'>{CRITERION_LABELS[criterion]}</span>
            <BandScore
              value={result[criterion]}
              className='mt-auto text-[22px]'
            />
            <span className='text-muted-foreground min-h-5 text-sm font-semibold'>
              {markOf(criterion, result)}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
