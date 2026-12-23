import { cn } from 'cn'

const TREE_COLORS = ['fill-tree-1', 'fill-tree-2', 'fill-tree-3'] as const

interface TreeProps {
  x: number
  y: number
  size: number
  tone: number
}

export function Tree({ x, y, size, tone }: TreeProps) {
  return (
    <g>
      <path
        d={`M${x} ${y} v${size * 1.7}`}
        className='stroke-trunk'
        strokeWidth={size / 4}
        strokeLinecap='round'
      />
      <circle cx={x} cy={y} r={size} className={TREE_COLORS[tone]} />
    </g>
  )
}

/** The hills at the bottom of a mint panel. The parent is `relative` and leaves room for them. */
export function HillScene({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('absolute inset-x-0 bottom-0 h-30', className)}
    >
      <svg
        viewBox='0 0 600 120'
        preserveAspectRatio='none'
        className='absolute inset-0 size-full'
      >
        <path
          d='M0 50 C 140 14 300 70 600 30 V120 H0Z'
          className='fill-hill-1'
        />
      </svg>
      <svg
        viewBox='0 0 180 120'
        className='absolute right-0 bottom-0 h-full overflow-visible'
      >
        <Tree x={104} y={34} size={17} tone={0} />
        <Tree x={54} y={46} size={11} tone={1} />
      </svg>
      <svg
        viewBox='0 0 600 120'
        preserveAspectRatio='none'
        className='absolute inset-0 size-full'
      >
        <path
          d='M0 84 C 180 50 380 100 600 66 V120 H0Z'
          className='fill-hill-2'
        />
      </svg>
    </div>
  )
}
