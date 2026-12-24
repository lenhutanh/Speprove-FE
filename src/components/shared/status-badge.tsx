import { cn } from 'cn'

const TONE_CLASS = {
  good: 'bg-mint-strong text-mint-foreground',
  waiting: 'bg-sun text-sun-foreground',
  quiet: 'bg-secondary text-secondary-foreground',
  bad: 'bg-rose text-rose-foreground',
} as const

export type BadgeTone = keyof typeof TONE_CLASS

const STATUS_CONFIG: Record<string, { label: string; tone: BadgeTone }> = {
  DRAFT: { label: 'Bản nháp', tone: 'waiting' },
  PUBLISHED: { label: 'Đã xuất bản', tone: 'good' },
  ARCHIVED: { label: 'Lưu trữ', tone: 'quiet' },
  ACTIVE: { label: 'Hoạt động', tone: 'good' },
  INACTIVE: { label: 'Tạm dừng', tone: 'quiet' },
  LOCKED: { label: 'Đã khóa', tone: 'bad' },
  SUCCESS: { label: 'Thành công', tone: 'good' },
  PENDING: { label: 'Đang chờ', tone: 'waiting' },
  CANCELED: { label: 'Đã hủy', tone: 'quiet' },
  EXPIRED: { label: 'Hết hạn', tone: 'quiet' },
  FAILED: { label: 'Thất bại', tone: 'bad' },
}

interface ToneBadgeProps {
  tone: BadgeTone
  children: string
  className?: string
}

/** A short word on a tinted background: a status, a difficulty, a level. */
export function ToneBadge({ tone, children, className }: ToneBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex w-fit shrink-0 items-center rounded-md px-2.5 py-0.75 text-[13px] leading-4.5 font-semibold whitespace-nowrap',
        TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

interface StatusBadgeProps {
  status: string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status.toUpperCase()]

  return (
    <ToneBadge tone={config?.tone ?? 'quiet'} className={className}>
      {label ?? config?.label ?? status}
    </ToneBadge>
  )
}
