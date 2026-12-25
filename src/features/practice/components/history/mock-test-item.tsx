import { BandScore } from '@/components/shared/band-score'
import { Badge } from '@/components/ui/badge'
import {
  MOCK_TEST_STATUS,
  OPEN_MOCK_TEST_STATUSES,
} from '@/features/practice/mock-test.constants'
import type { MockTestResponseDto } from '@/features/practice/mock-test.type'
import { isMockTestType, testName } from '@/features/practice/mock-test.util'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { formatDate } from '@/utils'
import { cn } from 'cn'
import type { ReactNode } from 'react'

export function MockTestItem({ test }: { test: MockTestResponseDto }) {
  return (
    <li className='flex min-h-18 items-center justify-between gap-3'>
      <div>
        <p className='font-semibold'>{testName(test.type)}</p>
        <p className='text-muted-foreground text-sm'>
          {formatDate(test.startedAt)}
        </p>
      </div>
      <div className='flex items-center gap-3.5'>
        <Outcome test={test} />
      </div>
    </li>
  )
}

function Outcome({ test }: { test: MockTestResponseDto }) {
  const page = `${route.mockTest}/${test.id}`

  if (OPEN_MOCK_TEST_STATUSES.includes(test.status)) {
    return (
      <>
        <Tag>Đang dở</Tag>
        <Action href={page}>Làm tiếp</Action>
      </>
    )
  }
  if (test.status === MOCK_TEST_STATUS.RETRY) {
    return (
      <>
        <Tag>Có câu lỗi</Tag>
        <Action href={page}>Thu lại</Action>
      </>
    )
  }
  if (test.status === MOCK_TEST_STATUS.COMPLETED) {
    return (
      <>
        <BandScore value={test.result?.overall} className='text-[17px]' />
        <Action href={`${page}/result`}>Xem</Action>
      </>
    )
  }
  if (test.status === MOCK_TEST_STATUS.FAILED) {
    return (
      <>
        <Tag className='bg-rose text-rose-foreground'>
          {test.refundedAt ? 'Lỗi, đã hoàn' : 'Lỗi'}
        </Tag>
        <Action
          href={
            isMockTestType(test.type)
              ? `${route.mockTest}?type=${test.type}`
              : route.learningPath
          }
        >
          Thi lại
        </Action>
      </>
    )
  }
  return <Tag>Đang chấm</Tag>
}

function Tag({
  className,
  children,
}: {
  className?: string
  children: string
}) {
  return (
    <Badge
      variant='secondary'
      className={cn('rounded-lg px-2.5 py-1 text-[13px]', className)}
    >
      {children}
    </Badge>
  )
}

function Action({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className='text-primary flex min-h-11 items-center text-[15px] font-semibold whitespace-nowrap hover:underline'
    >
      {children}
    </Link>
  )
}
