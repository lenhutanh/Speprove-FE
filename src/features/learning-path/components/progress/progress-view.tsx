'use client'

import { Container } from '@/components/layout'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useProgressQuery } from '@/features/learning-path/learning-path.query'
import { progressSummary } from '@/features/learning-path/progress.util'
import PathDiary from './path-diary'
import ProgressFigures from './progress-figures'

const TAB = { FIGURES: 'figures', DIARY: 'diary' } as const

export default function ProgressView() {
  const { data, isError, refetch } = useProgressQuery()
  const progress = data?.data

  if (isError && !progress) {
    return (
      <Container className='flex flex-1 flex-col'>
        <ErrorState
          title='Chưa tải được tiến bộ của bạn'
          onRetry={() => void refetch()}
        />
      </Container>
    )
  }

  const { title, lead } = progressSummary(progress?.weeks ?? [])

  return (
    <Container className='py-5 lg:py-7'>
      <Tabs defaultValue={TAB.FIGURES} className='gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-4'>
          {progress ? (
            <div className='flex-[1_1_26rem] space-y-1.5'>
              <h1 className='text-2xl font-bold tracking-tight text-balance lg:text-3xl'>
                {title}
              </h1>
              <p className='text-muted-foreground'>{lead}</p>
            </div>
          ) : (
            <Skeleton className='h-17 flex-[1_1_26rem] rounded-xl' />
          )}
          <TabsList
            variant='segmented'
            aria-label='Chọn nội dung'
            className='w-full sm:w-auto'
          >
            <TabsTrigger value={TAB.FIGURES} className='px-4.5'>
              Con số
            </TabsTrigger>
            <TabsTrigger value={TAB.DIARY} className='px-4.5'>
              Nhật ký
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value={TAB.FIGURES}>
          {progress ? (
            <ProgressFigures progress={progress} />
          ) : (
            <Skeleton className='h-96 rounded-xl' />
          )}
        </TabsContent>
        <TabsContent value={TAB.DIARY}>
          <PathDiary />
        </TabsContent>
      </Tabs>
    </Container>
  )
}
