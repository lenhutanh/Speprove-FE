'use client'

import type { CarouselApi } from '@/components/ui/carousel'
import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { TabsList, tabsListVariants } from '@/components/ui/tabs'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import type * as React from 'react'
import { useCallback, useState } from 'react'

interface ScrollableTabsListProps
  extends
    React.ComponentProps<typeof TabsList>,
    VariantProps<typeof tabsListVariants> {
  containerClassName?: string
}

export function ScrollableTabsList({
  className,
  variant = 'default',
  containerClassName,
  children,
  ...props
}: ScrollableTabsListProps) {
  const [overflowing, setOverflowing] = useState(false)

  const handleApi = useCallback((api: CarouselApi) => {
    if (!api) return
    const update = () => {
      setOverflowing(api.canScrollPrev() || api.canScrollNext())
    }
    update()
    api.on('reInit', update)
  }, [])

  return (
    <div className={cn('w-fit max-w-full', containerClassName)}>
      <TabsList
        variant={variant}
        className={cn('flex w-fit max-w-full items-center p-[3px]', className)}
        {...props}
      >
        <Carousel
          opts={{
            align: 'start',
            dragFree: true,
            containScroll: 'trimSnaps',
            watchDrag: overflowing,
          }}
          setApi={handleApi}
          onKeyDownCapture={() => {}}
          className='min-w-0 flex-1 [&_[data-slot=carousel-content]]:-my-[3px]'
        >
          <CarouselContent className='ml-0 items-center gap-1 py-[3px] [&>[data-slot=tabs-trigger]]:h-[29px] [&>[data-slot=tabs-trigger]]:flex-none'>
            {children}
          </CarouselContent>
          <CarouselPrevious
            type='button'
            className='left-1 z-10 size-6 shadow-md disabled:hidden'
          />
          <CarouselNext
            type='button'
            className='right-1 z-10 size-6 shadow-md disabled:hidden'
          />
        </Carousel>
      </TabsList>
    </div>
  )
}
