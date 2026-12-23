'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { BandScore } from '@/components/shared/band-score'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { UserAvatar } from '@/components/shared/user-avatar'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CRITERIA,
  CRITERION_LABELS,
} from '@/features/learning-path/learning-path.constants'
import {
  LEADERBOARD_BANDS,
  LEADERBOARD_FROM,
} from '@/features/practice/attempt.constants'
import { useLeaderboardQuery } from '@/features/practice/attempt.query'
import type { AttemptLeaderBoardType } from '@/features/practice/attempt.type'
import { formatDistanceToNow } from 'date-fns'
import { vi } from 'date-fns/locale'
import { Trophy } from 'lucide-react'
import { useState } from 'react'

export function LeaderboardTab({ questionId }: { questionId: string }) {
  const [band, setBand] = useState<number>(LEADERBOARD_FROM)
  const { data, isError, refetch } = useLeaderboardQuery({
    enabled: true,
    params: { questionId, band },
  })
  const entries = data?.data

  return (
    <div className='space-y-5'>
      <Tabs
        value={String(band)}
        onValueChange={(value) => setBand(Number(value))}
      >
        <TabsList variant='segmented' aria-label='Mức band'>
          {LEADERBOARD_BANDS.map((value) => (
            <TabsTrigger key={value} value={String(value)}>
              Band {value}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isError ? (
        <ErrorState
          title='Chưa tải được Bảng vàng'
          onRetry={() => void refetch()}
        />
      ) : !entries ? (
        <div className='space-y-3'>
          <Skeleton className='h-16 rounded-xl' />
          <Skeleton className='h-16 rounded-xl' />
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          bordered={false}
          icon={<Trophy />}
          title='Chưa có bài nào ở mức này'
          description='Bạn có thể là người đầu tiên.'
        />
      ) : (
        <Accordion type='single' collapsible className='border-y'>
          {entries.map((entry) => (
            <LeaderboardEntry key={entry.id} entry={entry} />
          ))}
        </Accordion>
      )}
    </div>
  )
}

function LeaderboardEntry({
  entry: { id, user, scores, audioUrl, transcript, createdAt },
}: {
  entry: AttemptLeaderBoardType
}) {
  const name = user?.fullName ?? 'Người học'

  return (
    <AccordionItem value={id}>
      <AccordionTrigger className='min-h-16 items-center py-3 text-base hover:no-underline [&>svg]:size-5 [&>svg]:translate-y-0'>
        <span className='flex min-w-0 flex-1 items-center gap-3'>
          <UserAvatar name={name} src={user?.avatar} className='size-10' />
          <span className='min-w-0 flex-1'>
            <span className='block truncate font-semibold'>{name}</span>
            <span className='text-muted-foreground block text-sm font-normal'>
              {formatDistanceToNow(createdAt, { addSuffix: true, locale: vi })}
            </span>
          </span>
          <BandScore value={scores.overall} className='text-xl' />
        </span>
      </AccordionTrigger>
      <AccordionContent className='space-y-4 pb-5'>
        <AudioPlayer url={audioUrl} label={`Bài nói của ${name}`} />
        <dl className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
          {CRITERIA.map((key) => (
            <div key={key}>
              <dt className='text-muted-foreground'>{CRITERION_LABELS[key]}</dt>
              <dd>
                <BandScore value={scores[key]} className='text-lg' />
              </dd>
            </div>
          ))}
        </dl>
        <p lang='en' className='text-base leading-relaxed'>
          {transcript}
        </p>
      </AccordionContent>
    </AccordionItem>
  )
}
