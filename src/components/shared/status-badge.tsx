import { Badge } from '@/components/ui/badge'
import { cn } from 'cn'

type StatusVariant = 'default' | 'secondary' | 'destructive' | 'outline'

const STATUS_CONFIG: Record<string, { label: string; variant: StatusVariant }> =
  {
    DRAFT: { label: 'Bản nháp', variant: 'secondary' },
    PUBLISHED: { label: 'Đã xuất bản', variant: 'default' },
    ARCHIVED: { label: 'Lưu trữ', variant: 'outline' },
    ACTIVE: { label: 'Hoạt động', variant: 'default' },
    INACTIVE: { label: 'Đã tắt', variant: 'secondary' },
    LOCKED: { label: 'Đã khóa', variant: 'destructive' },
    SUCCESS: { label: 'Thành công', variant: 'default' },
    PENDING: { label: 'Đang chờ', variant: 'secondary' },
    CANCELED: { label: 'Đã hủy', variant: 'outline' },
    EXPIRED: { label: 'Hết hạn', variant: 'outline' },
    FAILED: { label: 'Thất bại', variant: 'destructive' },
  }

interface StatusBadgeProps {
  status: string
  label?: string
  className?: string
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = status.toUpperCase()
  const config = STATUS_CONFIG[key] ?? {
    label: status,
    variant: 'outline' as const,
  }

  return (
    <Badge variant={config.variant} className={cn('font-medium', className)}>
      {label ?? config.label}
    </Badge>
  )
}
