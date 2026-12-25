'use client'

import { BandScore } from '@/components/shared/band-score'
import { Credit } from '@/components/shared/credit'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CRITERION_NAMES } from '@/features/learning-path/learning-path.constants'
import {
  useLearningPathQuery,
  useStageReportQuery,
} from '@/features/learning-path/learning-path.query'
import type { StageReport as Report } from '@/features/learning-path/learning-path.type'
import { stageFocus } from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'
import { isApiError } from '@/lib/api-error'
import route from '@/routes'
import { FileText } from 'lucide-react'

const NOT_FOUND = 404

function Findings({ grown, weak }: Pick<Report, 'grown' | 'weak'>) {
  // The lowest criterion can also be the one that grew most
  if (grown && grown === weak) {
    return (
      <p>
        Tiến bộ nhiều nhất là <strong>{CRITERION_NAMES[grown]}</strong>, nhưng
        đây vẫn là phần nên chú ý thêm.
      </p>
    )
  }
  return (
    <ul className='space-y-1.5'>
      {grown && (
        <li>
          Tiến bộ nhiều nhất: <strong>{CRITERION_NAMES[grown]}</strong>
        </li>
      )}
      {weak && (
        <li>
          Nên chú ý thêm: <strong>{CRITERION_NAMES[weak]}</strong>
        </li>
      )}
    </ul>
  )
}

function PartTable({ parts }: Pick<Report, 'parts'>) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Phần</TableHead>
          <TableHead>Luyện trong chặng</TableHead>
          <TableHead>Bài cuối chặng</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {parts.map(({ part, practice, test }) => (
          <TableRow key={part}>
            <TableHead scope='row'>Part {part}</TableHead>
            <TableCell>
              <BandScore value={practice} className='text-lg' />
            </TableCell>
            <TableCell>
              <BandScore value={test} className='text-lg' />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** What a stage gave: each part in practice and in the test, and what the next stage works on. */
export default function StageReport({ testId }: { testId: string }) {
  const { data, error, isError, refetch } = useStageReportQuery(testId)
  const { data: path } = useLearningPathQuery({ refetchOnMount: 'always' })
  const report = data?.data
  const goOn = (
    <Button asChild size='xl'>
      <Link href={route.learningPath}>Về lộ trình, học chặng tiếp</Link>
    </Button>
  )

  if (isApiError(error) && error.status === NOT_FOUND) {
    return (
      <EmptyState
        icon={<FileText />}
        title='Bài này không có báo cáo chặng'
        description='Báo cáo chỉ có khi bạn làm bài cuối của một chặng.'
        action={goOn}
      />
    )
  }
  if (isError) {
    return (
      <ErrorState title='Chưa mở được báo cáo' onRetry={() => void refetch()} />
    )
  }
  if (!report) return <Skeleton className='h-96 rounded-2xl' />

  const { stage, themes, parts, grown, weak, next, points } = report
  return (
    <div className='flex flex-col gap-5 py-2 lg:py-6'>
      <section className='bg-mint space-y-2 rounded-2xl px-5 py-6 lg:px-8 lg:py-8'>
        <h1 className='text-2xl font-bold tracking-tight text-balance lg:text-4xl'>
          Bạn đi hết chặng {stage} rồi
        </h1>
        {themes.length > 0 && (
          <p className='text-leaf'>
            Chủ đề đã học: {themes.map(({ name }) => name).join(', ')}
          </p>
        )}
        {points > 0 && (
          <p className='text-leaf'>
            Bài cuối chặng tặng bạn <Credit amount={points} signed />
          </p>
        )}
      </section>
      <section className='bg-card space-y-4 rounded-xl border px-5 py-5 sm:px-6'>
        <h2 className='text-xl font-bold'>Điểm từng phần</h2>
        <PartTable parts={parts} />
        <Findings grown={grown} weak={weak} />
      </section>
      <p>{stageFocus(next, path?.data?.level?.overall, 'Chặng sau')}</p>
      <div>{goOn}</div>
      <p className='text-muted-foreground text-sm'>
        Điểm là ước lượng của AI, không phải điểm IELTS chính thức.
      </p>
    </div>
  )
}
