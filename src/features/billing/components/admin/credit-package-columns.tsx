'use client'

import { logo } from '@/assets'
import type { DataTableColumn } from '@/components/shared/data-table'
import { RowActions, type RowActionItem } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { PERMISSION } from '@/constants/permission'
import {
  CREDIT_PACKAGE_STATUS,
  CREDIT_PACKAGE_STATUS_LABEL,
} from '@/features/billing/credit-package.constants'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import {
  CREDIT_PACKAGE_ACTION,
  type CreditPackageAction,
} from '@/features/billing/hooks/use-credit-package-actions'
import { formatDate } from '@/utils'
import { Pencil, Power, PowerOff, Trash2 } from 'lucide-react'
import Image from 'next/image'

interface CreditPackageColumnsParams {
  onEdit: (item: AdminCreditPackage) => void
  onAction: (action: CreditPackageAction, item: AdminCreditPackage) => void
}

const getCreditPackageActionItems = (
  item: AdminCreditPackage,
  { onEdit, onAction }: CreditPackageColumnsParams,
): RowActionItem[] => {
  const isActive = item.status === CREDIT_PACKAGE_STATUS.ACTIVE

  return [
    {
      label: 'Chỉnh sửa',
      icon: Pencil,
      permission: PERMISSION.CREDIT_PACKAGE.UPDATE,
      onClick: () => onEdit(item),
    },
    {
      label: isActive ? 'Tạm dừng' : 'Kích hoạt',
      icon: isActive ? PowerOff : Power,
      permission: PERMISSION.CREDIT_PACKAGE.UPDATE,
      onClick: () =>
        onAction(
          isActive
            ? CREDIT_PACKAGE_ACTION.DISABLE
            : CREDIT_PACKAGE_ACTION.ENABLE,
          item,
        ),
    },
    {
      label: 'Xóa bản nháp',
      icon: Trash2,
      permission: PERMISSION.CREDIT_PACKAGE.DELETE,
      variant: 'destructive',
      hidden: item.status !== CREDIT_PACKAGE_STATUS.DRAFT,
      onClick: () => onAction(CREDIT_PACKAGE_ACTION.DELETE, item),
    },
  ]
}

export const getCreditPackageColumns = (
  params: CreditPackageColumnsParams,
): DataTableColumn<AdminCreditPackage>[] => [
  {
    id: 'index',
    header: '#',
    headerClassName: 'w-12 text-center',
    cellClassName: 'text-muted-foreground text-center',
    cell: (_, index) => index + 1,
  },
  {
    id: 'amount',
    header: 'Giá',
    cellClassName: 'font-semibold tabular-nums',
    cell: (item) => `${item.amount.toLocaleString('vi-VN')}đ`,
  },
  {
    id: 'bonus',
    header: 'Tặng thêm',
    cellClassName: 'tabular-nums',
    cell: (item) => (item.bonusPercent > 0 ? `+${item.bonusPercent}%` : '0%'),
  },
  {
    id: 'points',
    header: 'Credit nhận được',
    cellClassName: 'font-semibold tabular-nums',
    cell: (item) => (
      <span className='inline-flex items-center gap-1.5'>
        <Image src={logo} alt='Credit' width={14} height={14} />
        {item.points.toLocaleString('vi-VN')}
      </span>
    ),
  },
  {
    id: 'status',
    header: 'Trạng thái',
    cell: (item) => (
      <StatusBadge
        status={item.status}
        label={CREDIT_PACKAGE_STATUS_LABEL[item.status]}
      />
    ),
  },
  {
    id: 'updatedAt',
    header: 'Cập nhật',
    headerClassName: 'hidden md:table-cell',
    cellClassName: 'text-muted-foreground hidden md:table-cell',
    cell: (item) => formatDate(item.updatedAt),
  },
  {
    id: 'actions',
    header: <span className='sr-only'>Thao tác</span>,
    headerClassName: 'w-12',
    cell: (item) => (
      <RowActions items={getCreditPackageActionItems(item, params)} />
    ),
  },
]
