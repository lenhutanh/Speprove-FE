import { BrandLogo } from '@/components/shared/brand-logo'
import { Tree } from '@/components/shared/hill-scene'
import { RoadLine } from '@/components/shared/road-parts'
import route from '@/routes'
import type { ReactNode } from 'react'

interface RoadClosedProps {
  title: string
  description: string
  action: ReactNode
  /** Small print, such as the code of an error */
  note?: ReactNode
}

/** A whole page for when there is no way on: a missing page, an error, no network. */
export function RoadClosed({
  title,
  description,
  action,
  note,
}: RoadClosedProps) {
  return (
    <main className='bg-mint flex min-h-svh flex-col overflow-hidden'>
      {/* A plain link: the app behind this page may be broken */}
      <a href={route.home} className='self-start px-6 pt-5'>
        <BrandLogo />
      </a>
      <div className='mx-auto flex max-w-160 flex-col items-center gap-3.5 px-4 pt-10 text-center'>
        <h1 className='text-3xl font-bold tracking-tight text-balance sm:text-[44px] sm:leading-tight'>
          {title}
        </h1>
        <p className='text-leaf text-[17px]'>{description}</p>
        {action}
        {note && <p className='text-leaf text-sm'>{note}</p>}
      </div>
      <div className='relative min-h-75 flex-1'>
        <svg
          aria-hidden
          viewBox='0 0 1180 340'
          preserveAspectRatio='xMidYMax slice'
          className='absolute inset-0 size-full'
        >
          <path
            d='M0 170 C 260 110 520 210 760 140 S 1060 110 1180 130 V340 H0Z'
            className='fill-hill-1'
          />
          <path
            d='M0 240 C 280 190 620 260 1180 200 V340 H0Z'
            className='fill-hill-2'
          />
          <Tree x={250} y={180} size={26} tone={0} />
          <Tree x={310} y={200} size={16} tone={1} />
          <Tree x={900} y={150} size={24} tone={0} />
          <Tree x={780} y={190} size={16} tone={2} />
          <RoadLine d='M590 380 C 590 300 560 280 590 236' width={40} />
          <path
            d='M530 236 V180 M650 236 V180'
            className='stroke-trunk'
            strokeWidth='8'
            strokeLinecap='round'
          />
          <path d='M510 176 h160 v26 h-160 Z' className='fill-coin' />
          <path
            d='M530 176 l-16 26 M574 176 l-16 26 M618 176 l-16 26 M662 176 l-16 26'
            stroke='#451a03'
            strokeWidth='8'
          />
        </svg>
      </div>
    </main>
  )
}
