'use client'

import { Container } from '@/components/layout'
import { EmptyState } from '@/components/shared/empty-state'
import { ErrorState } from '@/components/shared/error-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  forecastHref,
  newestFirst,
  quarterMonths,
  quarterTitle,
} from '@/features/forecast/forecast.util'
import { Link } from '@/i18n/navigation'
import { useForecastListQuery } from '@/queries'
import type { ForecastType } from '@/types'
import { BookOpen } from 'lucide-react'
import { SetHero } from './set-hero'

const LIST_PARAMS = { page: 1, limit: 100, sortOrder: 'desc' } as const

export default function SetListView() {
  const { data, isError, refetch } = useForecastListQuery({
    enabled: true,
    params: LIST_PARAMS,
  })
  const [latest, ...older] = [...(data?.data ?? [])].sort(newestFirst)

  return (
    <Container className='py-5 lg:py-7' contentClassName='space-y-6'>
      <div className='space-y-1.5'>
        <h1 className='text-2xl font-bold tracking-tight lg:text-3xl'>
          Bộ đề Forecast
        </h1>
        <p className='text-muted-foreground'>
          Mỗi quý một bộ, gồm chủ đề Part 1 và cue card Part 2, Part 3.
        </p>
      </div>
      {data ? (
        <>
          {latest ? (
            <SetHero forecast={latest} />
          ) : (
            <EmptyState
              icon={<BookOpen />}
              title='Chưa có bộ đề nào'
              description='Bộ đề mới sẽ hiện ở đây ngay khi được đăng.'
            />
          )}
          {older.length > 0 && <OlderSets forecasts={older} />}
        </>
      ) : isError ? (
        <ErrorState
          title='Chưa tải được bộ đề'
          onRetry={() => void refetch()}
        />
      ) : (
        <Skeleton className='h-110 rounded-2xl' />
      )}
    </Container>
  )
}

function OlderSets({ forecasts }: { forecasts: ForecastType[] }) {
  return (
    <section className='space-y-4'>
      <h2 className='text-lg font-bold'>Các quý trước</h2>
      <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
        {forecasts.map((forecast) => (
          <li
            key={forecast.id}
            className='bg-card flex flex-col gap-1.5 rounded-xl border p-5'
          >
            <h3 className='text-xl font-bold'>{quarterTitle(forecast)}</h3>
            <p className='text-muted-foreground text-sm'>
              {quarterMonths(forecast)}
            </p>
            <Button asChild variant='soft' size='touch' className='mt-3'>
              <Link
                href={forecastHref(forecast)}
                aria-label={`Mở bộ đề ${quarterTitle(forecast)}`}
              >
                Mở bộ đề
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
