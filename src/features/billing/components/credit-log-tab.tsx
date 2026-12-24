'use client'

import { Credit } from '@/components/shared/credit'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { AppPagination } from '@/components/shared/pagination'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { creditLogPageSchema } from '@/features/account/account.schema'
import { useCreditLogListQuery } from '@/features/billing/credit-log.query'
import type { CreditLogItem } from '@/features/billing/credit-log.type'
import { useAuth, useValidatedSearchParams } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { formatDate } from '@/utils'
import { cn } from 'cn'

const PAGE_SIZE = 10
const ALL = 'all'

const FILTERS = [
  { value: ALL, label: 'Tất cả' },
  { value: 'payment', label: 'Nạp' },
  { value: 'usage', label: 'Dùng' },
  { value: 'refund', label: 'Hoàn' },
  { value: 'reward', label: 'Thưởng' },
  { value: 'manual', label: 'Khác' },
] as const

export default function CreditLogTab() {
  const { user } = useAuth()
  const { params, setParams } = useValidatedSearchParams(creditLogPageSchema)
  const { data, isPending, isError, refetch } = useCreditLogListQuery({
    page: Number(params.page) || 1,
    limit: PAGE_SIZE,
    refType: params.refType,
    sortOrder: 'desc',
  })

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2 className='text-3xl font-bold sm:text-4xl'>
          <Credit amount={user?.balance ?? 0} />
        </h2>
        <Button asChild size='xl'>
          <Link href={route.payment}>Nạp thêm</Link>
        </Button>
      </div>
      <Tabs
        value={params.refType ?? ALL}
        onValueChange={(value) =>
          setParams({
            refType: creditLogPageSchema.shape.refType.safeParse(value).data,
          })
        }
      >
        <TabsList
          variant='segmented'
          aria-label='Lọc giao dịch'
          className='max-sm:grid-flow-row max-sm:grid-cols-3'
        >
          {FILTERS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {isPending ? (
        <Skeleton className='h-96 rounded-xl' />
      ) : isError ? (
        <ErrorState
          title='Chưa tải được lịch sử credit'
          onRetry={() => void refetch()}
        />
      ) : data.data.length === 0 ? (
        <EmptyState size='sm' title='Chưa có giao dịch nào loại này.' />
      ) : (
        <div>
          <ul className='divide-y border-t'>
            {data.data.map((item) => (
              <LogRow key={item.id} item={item} />
            ))}
          </ul>
          <AppPagination meta={data.meta} />
        </div>
      )}
    </div>
  )
}

function LogRow({ item }: { item: CreditLogItem }) {
  const isPlus = item.type === 'plus'

  return (
    <li className='flex items-center justify-between gap-4 py-3.5'>
      <div className='min-w-0'>
        <p className='wrap-anywhere'>{item.description}</p>
        <p className='text-muted-foreground text-sm'>
          {formatDate(item.createdAt)}, còn{' '}
          <Credit amount={item.balanceAfter} />
        </p>
      </div>
      <Credit
        signed
        amount={isPlus ? item.amount : -item.amount}
        className={cn(
          'shrink-0 text-[17px] font-bold',
          isPlus && 'text-primary',
        )}
      />
    </li>
  )
}
