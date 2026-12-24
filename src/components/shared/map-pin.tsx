import type { SVGProps } from 'react'

/** Where the learner stands. Its point is the middle of the bottom edge. */
export function MapPin(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox='0 0 32 40' {...props}>
      <path
        d='M16 39 C16 39 30 25 30 14.8 A14 14 0 1 0 2 14.8 C2 25 16 39 16 39Z'
        className='fill-pin'
      />
      <circle cx='16' cy='14.8' r='5.4' fill='white' />
    </svg>
  )
}
