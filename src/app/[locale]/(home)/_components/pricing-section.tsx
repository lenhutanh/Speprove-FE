'use client'

import { logo } from '@/assets'
import { Container } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from '@/i18n/navigation'
import { useCreditPackageListQuery } from '@/queries'
import route from '@/routes'
import { Check } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

const PACKAGE_TIERS = ['Starter', 'Basic', 'Standard', 'Intensive'] as const
const SKELETON_KEYS = ['p1', 'p2', 'p3', 'p4'] as const

export function PricingSection() {
  const t = useTranslations('home')
  const { data: pkgData, isLoading: isPkgLoading } = useCreditPackageListQuery()
  const packages = pkgData?.data ?? []

  return (
    <section className='bg-card border-border/40 border-y py-20 sm:py-24'>
      <Container>
        <div className='mx-auto mb-16 max-w-3xl space-y-3 text-center'>
          <h2 className='text-foreground text-3xl font-bold tracking-tight sm:text-4xl'>
            {t('pricing.title')}
          </h2>
          <p className='text-muted-foreground text-sm sm:text-base'>
            Nạp điểm linh hoạt không lo đăng ký tháng dài hạn, chỉ trả cho số
            lượt làm bài thực tế
          </p>
        </div>

        {isPkgLoading ? (
          <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
            {SKELETON_KEYS.map((key) => (
              <div
                key={key}
                className='bg-background border-border/60 space-y-4 rounded-2xl border p-6 shadow-sm'
              >
                <Skeleton className='h-6 w-20' />
                <Skeleton className='h-10 w-32' />
                <Skeleton className='h-4 w-full' />
                <Skeleton className='h-10 w-full' />
              </div>
            ))}
          </div>
        ) : (
          <div className='grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4'>
            {packages.map((pkg, idx) => {
              const isHighlighted = pkg.amount === 50000
              return (
                <div
                  key={pkg._id}
                  className={`bg-background relative flex flex-col rounded-2xl border p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 ${
                    isHighlighted
                      ? 'border-primary ring-primary/20 ring-1'
                      : 'border-border/80'
                  }`}
                >
                  {isHighlighted && (
                    <span className='bg-primary text-primary-foreground absolute -top-3 left-6 rounded-full border-0 px-3 py-1 text-[10px] font-bold uppercase shadow-sm'>
                      {pkg.badge || 'Được khuyên dùng'}
                    </span>
                  )}

                  <div className='flex-grow space-y-4'>
                    <div className='space-y-1.5'>
                      <span className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
                        {PACKAGE_TIERS[idx] ?? ''}
                      </span>
                      <div className='text-foreground flex items-baseline gap-1'>
                        <span className='text-3xl font-black tracking-tight'>
                          {pkg.amount.toLocaleString('vi-VN')}
                        </span>
                        <span className='text-sm font-semibold'>VND</span>
                      </div>
                    </div>

                    <div className='bg-accent/60 border-border/40 flex items-center gap-2 rounded-xl border p-2.5'>
                      <Image
                        src={logo}
                        alt='Points icon'
                        width={16}
                        height={16}
                      />
                      <span className='text-foreground text-sm font-bold'>
                        {t('pricing.points_short', {
                          points: pkg.points.toString(),
                        })}
                      </span>
                    </div>

                    <p className='text-muted-foreground text-xs leading-relaxed font-normal'>
                      {idx === 0 && t('pricing.pkg1')}
                      {idx === 1 && t('pricing.pkg2')}
                      {idx === 2 && t('pricing.pkg3')}
                      {idx === 3 && t('pricing.pkg4')}
                      {idx >= 4 && 'Gói nạp ưu đãi cho thành viên.'}
                    </p>

                    <ul className='border-border/40 space-y-2.5 border-t pt-4 text-xs'>
                      <li className='flex items-center gap-2'>
                        <Check className='h-4 w-4 flex-shrink-0 text-emerald-500' />
                        <span>Chấm điểm đầy đủ 4 tiêu chí</span>
                      </li>
                      <li className='flex items-center gap-2'>
                        <Check className='h-4 w-4 flex-shrink-0 text-emerald-500' />
                        <span>Chỉ lỗi ngữ pháp & từ vựng</span>
                      </li>
                    </ul>
                  </div>

                  <Button
                    asChild
                    className='mt-6 h-11 w-full cursor-pointer rounded-xl text-xs font-bold'
                    variant={isHighlighted ? 'default' : 'outline'}
                  >
                    <Link href={route.payment}>Nạp tiền ngay</Link>
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </Container>
    </section>
  )
}
