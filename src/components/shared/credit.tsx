import { cn } from 'cn'

export function CoinIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox='0 0 24 24'
      fill='none'
      className={cn('size-[1.15em] shrink-0', className)}
    >
      <circle cx='12' cy='12' r='11' className='fill-coin' />
      <circle
        cx='12'
        cy='12'
        r='7.2'
        className='stroke-coin-ink'
        strokeWidth='1.8'
      />
      <path
        d='M12 9v6'
        className='stroke-coin-ink'
        strokeWidth='2.2'
        strokeLinecap='round'
      />
    </svg>
  )
}

interface CreditProps {
  amount: number
  /** Shows "+" before a positive amount, for a reward or a ledger row */
  signed?: boolean
  className?: string
}

export function Credit({ amount, signed = false, className }: CreditProps) {
  const text = `${signed && amount > 0 ? '+' : ''}${amount.toLocaleString('vi-VN')}`

  return (
    <span
      role='img'
      aria-label={`${text} credit`}
      className={cn(
        'inline-flex items-center gap-[0.3em] whitespace-nowrap tabular-nums',
        className,
      )}
    >
      {text}
      <CoinIcon />
    </span>
  )
}
