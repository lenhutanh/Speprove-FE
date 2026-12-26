'use client'

import { Container } from '@/components/layout'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { AppPagination } from '@/components/shared/pagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import ReviewItem from '@/features/learning-path/components/home/review-item'
import { REVIEW_PAGE_SIZE } from '@/features/learning-path/learning-path.constants'
import { useReviewListQuery } from '@/features/learning-path/learning-path.query'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { ArrowLeft, Check } from 'lucide-react'
import { useState } from 'react'

/** Every question of the stage that is below the learning band and due to be repeated. */
export default function ReviewListView() {
  const [page, setPage] = useState(1)
  const { data, isError, refetch } = useReviewListQuery({
    page,
    limit: REVIEW_PAGE_SIZE,
  })
  const items = data?.data

  return (
    <Container className='py-5 lg:py-7' contentClassName='max-w-190 space-y-5'>
      <div className='space-y-1.5'>
        <Button asChild variant='link' className='h-11 px-0'>
          <Link href={route.learningPath}>
            <ArrowLeft />
            Về lộ trình
          </Link>
        </Button>
        <h1 className='text-2xl font-bold tracking-tight lg:text-3xl'>
          Nên ôn
        </h1>
        <p className='text-muted-foreground'>
          Những câu của chặng này còn thấp hơn band đang học và đã tới lúc nói
          lại. Câu nào đạt band thì tự rời danh sách.
        </p>
      </div>
      {isError && !items ? (
        <ErrorState
          title='Chưa tải được danh sách'
          onRetry={() => void refetch()}
        />
      ) : !items ? (
        <Skeleton className='h-80 rounded-xl' />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Check />}
          title='Không có câu nào cần ôn'
          description='Câu bạn nói hôm nay, nếu cần ôn, sẽ có ở đây từ ngày mai.'
        />
      ) : (
        <>
          <ul className='bg-card rounded-xl border px-5 pb-1.5 sm:px-6 [&>li:first-child]:border-t-0'>
            {items.map((item) => (
              <ReviewItem key={item.question.id} item={item} />
            ))}
          </ul>
          <AppPagination meta={data.meta} onPageChange={setPage} />
        </>
      )}
    </Container>
  )
}
