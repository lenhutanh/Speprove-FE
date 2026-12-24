import { cn } from 'cn'
import type { ReactNode } from 'react'

const TONES = {
  default: 'bg-muted text-muted-foreground',
  success: 'bg-mint-strong text-mint-foreground',
  warning: 'bg-sun text-sun-foreground',
  error: 'bg-rose text-rose-foreground',
} as const

interface ResultMessageProps {
  icon: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  tone?: keyof typeof TONES
  className?: string
  children?: ReactNode
}

/** A message that fills the page: a result, an error, nothing to show yet. */
export function ResultMessage({
  icon,
  title,
  description,
  actions,
  tone = 'default',
  className,
  children,
}: ResultMessageProps) {
  return (
    <section
      className={cn(
        'm-auto flex min-h-[60svh] w-full max-w-lg flex-col items-center justify-center gap-4 px-4 py-10 text-center',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid size-18 place-items-center rounded-full [&_svg]:size-8',
          TONES[tone],
        )}
      >
        {icon}
      </span>
      <h1 className='text-2xl font-bold tracking-tight text-balance sm:text-3xl'>
        {title}
      </h1>
      {description && (
        <div className='text-muted-foreground max-w-[46ch] text-base'>
          {description}
        </div>
      )}
      {children}
      {actions && (
        <div className='mt-2 flex flex-wrap justify-center gap-3'>
          {actions}
        </div>
      )}
    </section>
  )
}
