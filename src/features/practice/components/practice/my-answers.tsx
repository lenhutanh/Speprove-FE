'use client'

import { BandScore } from '@/components/shared/band-score'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  ATTEMPT_STATUS,
  LEADERBOARD_FROM,
} from '@/features/practice/attempt.constants'
import { useToggleShareMutation } from '@/features/practice/attempt.query'
import type { AttemptListItem } from '@/features/practice/attempt.type'
import { FailureNotice } from '@/features/practice/components/practice/failure-notice'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { formatMoment } from '@/utils/date.util'
import { History, Trophy } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

interface MyAnswersProps {
  answers?: AttemptListItem[]
  isError: boolean
  onRetry: () => void
  answerHref: (attemptId: string) => string
}

export function MyAnswers({
  answers,
  isError,
  onRetry,
  answerHref,
}: MyAnswersProps) {
  const { isAuthenticated } = useAuth()
  const pathname = usePathname()

  if (!isAuthenticated) {
    return (
      <EmptyState
        bordered={false}
        icon={<History />}
        title='Bài đã nói của bạn'
        description='Đăng nhập thì các lần nói của bạn được lưu ở đây để so sánh.'
        action={
          <Button asChild size='xl' variant='outline'>
            <Link
              href={`${route.login}?returnUrl=${encodeURIComponent(pathname)}`}
            >
              Đăng nhập
            </Link>
          </Button>
        }
      />
    )
  }
  if (isError) {
    return <ErrorState title='Chưa tải được bài đã nói' onRetry={onRetry} />
  }
  if (!answers) {
    return (
      <div className='space-y-3'>
        <Skeleton className='h-16 rounded-xl' />
        <Skeleton className='h-16 rounded-xl' />
      </div>
    )
  }
  if (answers.length === 0) {
    return (
      <EmptyState
        bordered={false}
        icon={<History />}
        title='Bạn chưa nói câu này lần nào'
        description='Các lần nói của bạn được lưu ở đây để so sánh.'
      />
    )
  }

  return (
    <div className='space-y-4'>
      <ul className='divide-y border-b'>
        {answers.map((answer) => (
          <AnswerRow
            key={answer.id}
            answer={answer}
            href={answerHref(answer.id)}
          />
        ))}
      </ul>
      <p className='text-muted-foreground text-sm'>
        Bảng vàng nhận bài từ {LEADERBOARD_FROM.toFixed(1)} trở lên.
      </p>
    </div>
  )
}

function AnswerRow({
  answer: { id, status, summary, failure, refundedAt, isPublic, createdAt },
  href,
}: {
  answer: AttemptListItem
  href: string
}) {
  const isDone = status === ATTEMPT_STATUS.DONE
  const isFailed = status === ATTEMPT_STATUS.FAILED
  const isShareable = isPublic || (summary?.overall ?? 0) >= LEADERBOARD_FROM

  return (
    <li className='flex min-h-15 flex-wrap items-center gap-x-4 gap-y-1 py-3'>
      <div className='min-w-0 flex-1'>
        <p className='font-medium'>{formatMoment(createdAt)}</p>
        <p className='text-muted-foreground text-sm'>
          {isFailed ? (
            <FailureNotice code={failure?.code} refundedAt={refundedAt} />
          ) : !isDone ? (
            'Xong là mình báo cho bạn.'
          ) : (
            summary?.estimated && 'Ước tính, vì máy không nghe ra lời nào.'
          )}
        </p>
      </div>
      {isDone ? (
        <>
          {isShareable && <ShareButton id={id} isPublic={isPublic} />}
          <BandScore
            value={summary?.overall}
            className='min-w-10 text-right text-lg'
          />
          <Button asChild variant='outline' size='touch'>
            <Link href={href}>Xem lại</Link>
          </Button>
        </>
      ) : (
        <Badge
          className={
            isFailed
              ? 'bg-rose text-rose-foreground px-3 py-1 text-sm'
              : 'bg-sun text-sun-foreground px-3 py-1 text-sm'
          }
        >
          {isFailed ? (refundedAt ? 'Lỗi, đã hoàn' : 'Chấm lỗi') : 'Đang chấm'}
        </Badge>
      )}
    </li>
  )
}

function ShareButton({ id, isPublic }: { id: string; isPublic: boolean }) {
  const [isAsking, setIsAsking] = useState(false)
  const toggleShare = useToggleShareMutation()

  const share = (next: boolean) =>
    toggleShare.mutate(
      { id, isPublic: next },
      {
        onSuccess: () => {
          setIsAsking(false)
          toast.success(
            next ? 'Bài của bạn đã lên Bảng vàng.' : 'Đã gỡ khỏi Bảng vàng.',
          )
        },
        onError: () =>
          toast.error('Chưa lưu được, bạn thử lại sau một lát nhé.'),
      },
    )

  return (
    <>
      <Button
        variant='ghost'
        size='touch'
        className='text-primary max-sm:order-last max-sm:-ml-4 max-sm:basis-full max-sm:justify-start'
        disabled={toggleShare.isPending}
        onClick={() => (isPublic ? share(false) : setIsAsking(true))}
      >
        <Trophy />
        {isPublic ? 'Đang ở Bảng vàng, gỡ xuống' : 'Đưa lên Bảng vàng'}
      </Button>
      <ConfirmDialog
        open={isAsking}
        onOpenChange={setIsAsking}
        title='Đưa bài này lên Bảng vàng?'
        description='Ai vào trang này, kể cả khách, cũng nghe được bài nói, đọc được lời nói và thấy điểm. Lỗi và góp ý chỉ mình bạn thấy. Bạn gỡ xuống lúc nào cũng được.'
        confirmLabel='Đưa lên'
        cancelLabel='Để sau'
        isLoading={toggleShare.isPending}
        onConfirm={() => share(true)}
      />
    </>
  )
}
