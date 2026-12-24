import { cn } from 'cn'
import type { ReactNode } from 'react'

interface RoadStepProps {
  number: number
  title: string
  description: string
  link?: ReactNode
  id?: string
  /** What the step looks like in the app */
  children: ReactNode
}

/** One stretch of the road: it bends to the left, then to the right. Phones have it on the left edge. */
export function RoadStep({
  number,
  title,
  description,
  link,
  id,
  children,
}: RoadStepProps) {
  const isFlipped = number % 2 === 0
  const bend = isFlipped ? 80 : 20

  return (
    <li
      id={id}
      className='grid scroll-mt-16 grid-cols-[44px_minmax(0,1fr)] gap-x-4.5 lg:grid-cols-[minmax(0,1fr)_180px_minmax(0,1fr)] lg:gap-x-0'
    >
      <div
        aria-hidden
        className='relative row-span-2 lg:col-start-2 lg:row-span-1 lg:row-start-1'
      >
        <svg
          viewBox='0 0 100 100'
          preserveAspectRatio='none'
          className='absolute inset-0 h-[calc(100%+1px)] w-full overflow-visible'
          fill='none'
        >
          <Stretch bend={bend} className='stroke-road stroke-24 lg:stroke-36' />
          <Stretch
            bend={bend}
            className='stroke-road-dash stroke-3 [stroke-dasharray:12_12]'
          />
        </svg>
        <span
          style={{ '--bend': `${bend}%` } as React.CSSProperties}
          className='bg-primary text-primary-foreground ring-mint absolute top-16 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full font-bold ring-5 lg:top-1/2 lg:left-(--bend) lg:size-14 lg:text-xl'
        >
          {number}
        </span>
      </div>
      <div
        className={cn(
          'flex flex-col items-start gap-3.5 pt-11 lg:row-start-1 lg:self-center lg:pt-0',
          isFlipped ? 'lg:col-start-3' : 'lg:col-start-1',
        )}
      >
        <h2 className='text-[25px] leading-tight font-bold tracking-tight text-balance sm:text-[34px]'>
          {title}
        </h2>
        <p className='text-leaf max-w-[46ch] text-[17px]'>{description}</p>
        {link}
      </div>
      <div
        className={cn(
          'pt-5 pb-9 lg:row-start-1 lg:self-center lg:py-11',
          isFlipped ? 'lg:col-start-1' : 'lg:col-start-3',
        )}
      >
        <div className='bg-card flex flex-col gap-4 rounded-2xl p-5 sm:p-6'>
          {children}
        </div>
      </div>
    </li>
  )
}

function Stretch({ bend, className }: { bend: number; className: string }) {
  return (
    <path
      d={`M50 0 C 50 25 ${bend} 25 ${bend} 50 C ${bend} 75 50 75 50 100`}
      vectorEffect='non-scaling-stroke'
      className={className}
    />
  )
}
