import { cn } from 'cn'

const HEIGHTS = [28, 50, 80, 42, 98, 68, 35, 88, 60, 32, 72, 48, 25]

/** Somebody is speaking. The height of the parent sets the size. */
export function VoiceBars({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('flex h-20 items-center gap-1.75', className)}
    >
      {HEIGHTS.map((height, bar) => (
        <span
          key={bar}
          className='bg-tree-2 motion-safe:animate-voice w-2 rounded-full'
          style={{
            height: `${height}%`,
            animationDelay: `${(bar % 5) * 0.12}s`,
          }}
        />
      ))}
    </span>
  )
}
