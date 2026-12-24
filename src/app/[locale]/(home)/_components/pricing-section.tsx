'use client'

import { Container } from '@/components/layout'
import { PRICING_ID } from '@/components/layout/learner-nav'
import { Credit } from '@/components/shared/credit'
import { ErrorState } from '@/components/shared/error-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useCreditPackageListQuery } from '@/features/billing/credit-package.query'
import { PRICING_TYPE } from '@/features/billing/pricing.constants'
import { usePricingQuery } from '@/features/billing/pricing.query'
import { findPoints } from '@/features/billing/pricing.util'
import { formatVnd } from '@/utils'
import type { ReactNode } from 'react'

const PRICED = [
  { name: 'Một câu Part 1', type: PRICING_TYPE.PRACTICE, part: 1 },
  { name: 'Một cue card Part 2', type: PRICING_TYPE.PRACTICE, part: 2 },
  { name: 'Một câu Part 3', type: PRICING_TYPE.PRACTICE, part: 3 },
  { name: 'Thi thử cả bài', type: PRICING_TYPE.MOCK, part: null },
]

export function PricingSection() {
  const pricing = usePricingQuery()
  const packages = useCreditPackageListQuery()

  return (
    <section id={PRICING_ID} className='scroll-mt-16'>
      <Container
        className='pt-14 pb-10 lg:pt-22'
        contentClassName='flex flex-col gap-9'
      >
        <div className='flex flex-col gap-2.5'>
          <h2 className='text-3xl font-bold tracking-tight sm:text-[40px] sm:leading-tight'>
            Luyện bao nhiêu, trả bấy nhiêu
          </h2>
          <p className='text-muted-foreground max-w-[60ch] text-[17px]'>
            Không có gói tháng. Bạn nạp credit bằng chuyển khoản, credit không
            dùng tới thì vẫn còn đó.
          </p>
        </div>
        <div className='grid gap-x-18 gap-y-10 md:grid-cols-2'>
          <PriceList title='Mỗi lần luyện' query={pricing}>
            {PRICED.map(({ name, type, part }) => {
              const points = findPoints(pricing.data?.data, type, part)
              return (
                points !== undefined && (
                  <PriceRow key={name} name={name}>
                    <Credit amount={points} />
                  </PriceRow>
                )
              )
            })}
            <PriceRow name='Đo trình độ, kiểm tra mốc, ôn từ vựng'>
              Miễn phí
            </PriceRow>
          </PriceList>
          <PriceList title='Nạp credit' query={packages}>
            {packages.data?.data.map(({ id, amount, points, bonusPercent }) => (
              <PriceRow key={id} name={formatVnd(amount)}>
                <Credit amount={points} />
                {bonusPercent > 0 && (
                  <span className='text-band-mid block text-sm font-normal'>
                    tặng thêm {bonusPercent}%
                  </span>
                )}
              </PriceRow>
            ))}
          </PriceList>
        </div>
        <p className='bg-mint text-leaf rounded-xl px-5 py-4'>
          Hệ thống chấm lỗi thì credit của câu đó tự trả lại cho bạn.
        </p>
      </Container>
    </section>
  )
}

interface PriceListProps {
  title: string
  query: { isPending: boolean; isError: boolean; refetch: () => unknown }
  children: ReactNode
}

function PriceList({ title, query, children }: PriceListProps) {
  return (
    <div>
      <h3 className='mb-3 text-xl font-bold'>{title}</h3>
      {query.isPending ? (
        <Skeleton className='h-64 rounded-xl' />
      ) : query.isError ? (
        <ErrorState
          title='Chưa tải được bảng giá'
          onRetry={() => void query.refetch()}
        />
      ) : (
        <ul className='divide-y border-y'>{children}</ul>
      )}
    </div>
  )
}

function PriceRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <li className='flex min-h-13 items-center justify-between gap-3 py-2'>
      <span>{name}</span>
      <span className='text-right font-semibold whitespace-nowrap'>
        {children}
      </span>
    </li>
  )
}
