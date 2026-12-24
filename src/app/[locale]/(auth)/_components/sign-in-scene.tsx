import { Tree } from '@/components/shared/hill-scene'
import { MapPin } from '@/components/shared/map-pin'
import { RoadFlag, RoadLine } from '@/components/shared/road-parts'
import { cn } from 'cn'

/** The road from where the learner stands up to the goal. */
export function SignInScene({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('bg-mint relative overflow-hidden', className)}
    >
      <svg
        viewBox='0 0 560 760'
        preserveAspectRatio='xMidYMax slice'
        className='absolute inset-0 size-full'
      >
        <path
          d='M0 250 C 140 190 330 280 560 200 V760 H0Z'
          className='fill-hill-1'
        />
        <path
          d='M0 390 C 170 330 340 430 560 360 V760 H0Z'
          className='fill-hill-2'
        />
        <path
          d='M0 580 C 200 520 380 610 560 550 V760 H0Z'
          className='fill-hill-3'
        />
        <Tree x={90} y={330} size={26} tone={0} />
        <Tree x={470} y={300} size={22} tone={1} />
        <Tree x={320} y={520} size={24} tone={0} />
        <Tree x={60} y={480} size={18} tone={2} />
        <Tree x={500} y={620} size={26} tone={1} />
        <RoadLine
          d='M280 780 C 280 680 130 660 130 580 S 420 520 420 430 S 200 370 200 300 S 380 250 380 176'
          width={38}
        />
        <RoadFlag x={380} y={176} height={106} />
        <MapPin x={102} y={506} width={56} height={70} />
      </svg>
    </div>
  )
}
