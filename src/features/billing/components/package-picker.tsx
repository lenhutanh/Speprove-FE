import { Credit } from '@/components/shared/credit'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { CHOSEN_ROW_CLASS, TILE_CLASS } from '@/components/shared/tile'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { useCreditPackageListQuery } from '@/features/billing/credit-package.query'
import type { CreditPackage } from '@/features/billing/credit-package.type'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import {
  costLeft,
  dayInSentence,
} from '@/features/learning-path/learning-path.util'
import { useStudyTime } from '@/features/learning-path/use-study-time'
import { useAuth } from '@/hooks'
import { formatVnd } from '@/utils'
import { cn } from 'cn'
import { useState } from 'react'

interface PackagePickerProps {
  isCreating: boolean
  onPay: (packageId: string) => void
}

export function PackagePicker({ isCreating, onPay }: PackagePickerProps) {
  const { data, isPending, isError, refetch } = useCreditPackageListQuery()
  const packages = data?.data ?? []
  const [pickedId, setPickedId] = useState<string>()
  const picked =
    packages.find(({ id }) => id === pickedId) ??
    packages.find(({ bonusPercent }) => bonusPercent > 0) ??
    packages[0]

  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h1 className='text-2xl font-bold tracking-tight sm:text-3xl'>
          Nạp credit
        </h1>
        <BalanceLine />
      </div>
      {isPending ? (
        <Skeleton className='h-60 rounded-xl' />
      ) : isError ? (
        <ErrorState
          title='Chưa tải được các gói nạp'
          onRetry={() => void refetch()}
        />
      ) : !picked ? (
        <EmptyState title='Hiện chưa có gói nạp nào' />
      ) : (
        <div className='grid items-start gap-6 lg:grid-cols-[3fr_2fr]'>
          <RadioGroup
            aria-label='Gói nạp'
            value={picked.id}
            onValueChange={setPickedId}
            className='sm:grid-cols-2'
          >
            {packages.map((item) => (
              <PackageCard key={item.id} item={item} />
            ))}
          </RadioGroup>
          <Summary
            picked={picked}
            isCreating={isCreating}
            onPay={() => onPay(picked.id)}
          />
        </div>
      )}
    </div>
  )
}

function BalanceLine() {
  const balance = useAuth().user?.balance ?? 0
  const session = useLearningPathQuery().data?.data.session
  const missing = session ? costLeft(session) - balance : 0

  return (
    <p className='text-muted-foreground'>
      Bạn còn <Credit amount={balance} />
      {session &&
        (missing > 0 ? (
          <>
            , còn thiếu <Credit amount={missing} /> cho buổi{' '}
            {dayInSentence(session.date)}
          </>
        ) : (
          `, đủ cho buổi ${dayInSentence(session.date)}`
        ))}
      .
    </p>
  )
}

function PackageCard({ item }: { item: CreditPackage }) {
  return (
    <label
      className={cn(
        TILE_CLASS,
        CHOSEN_ROW_CLASS,
        'flex min-h-29 cursor-pointer gap-3.5 px-5 py-4.5',
      )}
    >
      <RadioGroupItem value={item.id} className='mt-1.5 size-5' />
      <span>
        <Credit amount={item.points} className='text-2xl font-bold' />
        <span className='block'>{formatVnd(item.amount)}</span>
        {item.bonusPercent > 0 && (
          <span className='text-sun-foreground block text-sm font-semibold'>
            Tặng thêm {item.bonusPercent}%
          </span>
        )}
      </span>
    </label>
  )
}

interface SummaryProps {
  picked: CreditPackage
  isCreating: boolean
  onPay: () => void
}

function Summary({ picked, isCreating, onPay }: SummaryProps) {
  const lasts = useStudyTime()(picked.points)

  return (
    <section className='bg-card flex flex-col gap-3.5 rounded-xl border px-6 py-5.5'>
      <h2 className='text-2xl font-bold'>
        <Credit amount={picked.points} />
      </h2>
      {lasts && <p>Đủ cho {lasts}.</p>}
      <p className='flex justify-between border-t pt-3.5 text-lg'>
        Thanh toán <strong>{formatVnd(picked.amount)}</strong>
      </p>
      <Button size='xl' disabled={isCreating} onClick={onPay}>
        {isCreating && <Spinner />}
        Tạo mã chuyển khoản
      </Button>
    </section>
  )
}
