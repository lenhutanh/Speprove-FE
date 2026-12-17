import type { RowActionItem } from '@/components/shared/row-actions'
import { CONTENT_STATUS, type ContentStatus } from '@/constants'
import { Power, PowerOff, Trash2 } from 'lucide-react'

interface LifecycleHandlers {
  onToggleStatus: () => void
  onDelete: () => void
}

export const getLifecycleItems = (
  status: ContentStatus,
  permission: string,
  handlers: LifecycleHandlers,
): RowActionItem[] => {
  const isActive = status === CONTENT_STATUS.ACTIVE

  return [
    {
      label: isActive ? 'Tạm dừng' : 'Kích hoạt',
      icon: isActive ? PowerOff : Power,
      permission,
      onClick: handlers.onToggleStatus,
    },
    {
      label: 'Xóa bản nháp',
      icon: Trash2,
      permission,
      variant: 'destructive',
      hidden: status !== CONTENT_STATUS.DRAFT,
      onClick: handlers.onDelete,
    },
  ]
}
