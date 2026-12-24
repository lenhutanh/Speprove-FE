'use client'

import { Container } from '@/components/layout'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { AppPagination } from '@/components/shared/pagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth, useQueryParams, useValidatedSearchParams } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { Plus, Users } from 'lucide-react'
import { useLobby } from '../../hooks/use-lobby'
import { useVoiceRoomsQuery } from '../../voice-room.query'
import { voiceRoomListSchema } from '../../voice-room.schema'
import { RoomCard } from './room-card'
import { RoomFilters } from './room-filters'

const GRID_CLASS = 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3'
const SKELETON_CARDS = 6

export default function RoomListView() {
  const { isAuthenticated } = useAuth()
  const { setQueryParams } = useQueryParams()
  const { params } = useValidatedSearchParams(voiceRoomListSchema)
  const { data, isError, refetch } = useVoiceRoomsQuery(params)
  useLobby()

  const rooms = data?.data
  const isFiltered = Boolean(params.search || params.topicType || params.level)
  const createLink = isAuthenticated && (
    <Button asChild size='xl'>
      <Link href={route.newVoiceRoom}>
        <Plus />
        Mở phòng mới
      </Link>
    </Button>
  )

  return (
    <Container className='py-5 lg:py-7' contentClassName='space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='space-y-1.5'>
          <h1 className='text-2xl font-bold tracking-tight lg:text-3xl'>
            Vào nói chuyện cùng nhau
          </h1>
          <p className='text-muted-foreground'>
            Mỗi phòng từ 2 đến 10 người. Không chấm điểm, không tốn credit.
          </p>
        </div>
        {createLink}
      </div>
      <RoomFilters
        topicType={params.topicType}
        level={params.level}
        onChange={setQueryParams}
      />
      {!rooms ? (
        isError ? (
          <ErrorState
            title='Chưa tải được danh sách phòng'
            description='Có thể mạng đang chậm. Bạn thử lại giúp mình.'
            onRetry={() => void refetch()}
          />
        ) : (
          <div role='status' aria-label='Đang tải phòng' className={GRID_CLASS}>
            {Array.from({ length: SKELETON_CARDS }, (_, index) => (
              <Skeleton key={index} className='h-59 rounded-xl' />
            ))}
          </div>
        )
      ) : rooms.length > 0 ? (
        <>
          <div className={GRID_CLASS}>
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
          <AppPagination meta={data.meta} />
        </>
      ) : isFiltered ? (
        <EmptyState
          icon={<Users />}
          title='Không có phòng nào khớp'
          description='Bạn thử bỏ bớt lựa chọn, hoặc mở một phòng mới.'
        />
      ) : (
        <EmptyState
          icon={<Users />}
          title='Chưa có phòng nào mở'
          description='Bạn mở phòng trước đi, người khác sẽ thấy và vào nói cùng.'
          action={createLink}
        />
      )}
    </Container>
  )
}
