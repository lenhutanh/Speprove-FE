'use client'

import { useSocket } from '@/components/providers/socket-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SOCKET_EVENTS } from '@/constants'
import { useMockTestListQuery } from '@/features/practice/mock-test.query'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { History } from 'lucide-react'
import { useEffect } from 'react'
import { MockTestItem } from './mock-test-item'

export default function MockTestHistoryTab() {
  const { data, isPending, isError, refetch } = useMockTestListQuery()
  const { socket } = useSocket()

  useEffect(() => {
    if (!socket) return

    socket.on(SOCKET_EVENTS.MOCK_TEST_UPDATED, refetch)
    return () => {
      socket.off(SOCKET_EVENTS.MOCK_TEST_UPDATED, refetch)
    }
  }, [refetch, socket])

  const tests = [...(data?.data ?? [])].sort((a, b) =>
    b.startedAt.localeCompare(a.startedAt),
  )

  return (
    <div className='flex flex-col gap-5'>
      <h2 className='text-lg font-bold'>Lịch sử thi thử</h2>
      {isPending ? (
        <Skeleton className='h-72 rounded-xl' />
      ) : isError ? (
        <ErrorState
          title='Chưa tải được lịch sử thi thử'
          onRetry={() => void refetch()}
        />
      ) : tests.length === 0 ? (
        <EmptyState
          bordered={false}
          icon={<History />}
          title='Bạn chưa thi thử lần nào'
          description='Thi xong, điểm từng lần nằm ở đây để bạn xem lại.'
          action={
            <Button asChild size='touch'>
              <Link href={route.mockTest}>Thi thử</Link>
            </Button>
          }
        />
      ) : (
        <ul className='divide-y border-t'>
          {tests.map((test) => (
            <MockTestItem key={test.id} test={test} />
          ))}
        </ul>
      )}
    </div>
  )
}
