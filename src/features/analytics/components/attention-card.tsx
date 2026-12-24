'use client'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { StatsDays } from '@/features/analytics/analytics.constants'
import {
  useAttentionItems,
  type AttentionItem,
} from '@/features/analytics/hooks/use-attention-items'
import { Link } from '@/i18n/navigation'

/** What still waits now, with what to do about each line. The bell tells when each thing came up. */
export function AttentionCard({ days }: { days: StatsDays }) {
  const { items, isLoading, isError, retry } = useAttentionItems(days)
  const isCalm = items.length === 0 && !isLoading && !isError

  return (
    <section
      aria-label='Việc cần xem'
      className='bg-card min-w-0 self-start rounded-xl border px-3.5 py-3.5 sm:px-5'
    >
      <h2 className='text-lg leading-7 font-bold'>Việc cần xem</h2>
      {isCalm && (
        <p className='text-muted-foreground mt-1 text-[15px]'>
          Không có việc nào đang chờ bạn.
        </p>
      )}
      {items.length > 0 && (
        <ul className='mt-3 divide-y border-t'>
          {items.map((item) => (
            <AttentionRow key={item.id} item={item} />
          ))}
        </ul>
      )}
      {isLoading && <Skeleton className='mt-3 h-14 w-full' />}
      {isError && (
        <div className='flex flex-wrap items-center justify-between gap-3 border-t pt-3'>
          <p className='text-muted-foreground text-[15px]'>
            Chưa tải được đủ danh sách
          </p>
          <Button variant='outline' size='touch' onClick={retry}>
            Thử lại
          </Button>
        </div>
      )}
    </section>
  )
}

function AttentionRow({ item }: { item: AttentionItem }) {
  return (
    <li className='flex items-center justify-between gap-4 py-3.5 last:pb-1'>
      <div className='min-w-0'>
        <p className='text-[15px] font-semibold'>{item.title}</p>
        <p className='text-muted-foreground text-sm'>{item.note}</p>
      </div>
      {item.href && (
        <Link
          href={item.href}
          aria-label={`${item.action}: ${item.title}`}
          className='text-primary shrink-0 font-semibold underline underline-offset-3'
        >
          {item.action}
        </Link>
      )}
    </li>
  )
}
