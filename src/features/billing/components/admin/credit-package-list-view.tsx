'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Credit } from '@/components/shared/credit'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { CREDIT_PACKAGE_STATUS } from '@/features/billing/credit-package.constants'
import { useAdminCreditPackageListQuery } from '@/features/billing/credit-package.query'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import {
  useCreditPackageDeleteAction,
  useCreditPackageStatusAction,
} from '@/features/billing/hooks/use-credit-package-actions'
import { formatVnd } from '@/utils'
import { Coins, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { CreditPackageFormDialog } from './credit-package-form-dialog'

export function CreditPackageListView() {
  const { data, isLoading, isError, refetch } = useAdminCreditPackageListQuery()
  const packages = data?.data ?? []
  const statusAction = useCreditPackageStatusAction(packages)
  const deleteAction = useCreditPackageDeleteAction()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCreditPackage | null>(null)

  const openForm = (item: AdminCreditPackage | null) => {
    setEditing(item)
    setFormOpen(true)
  }

  const columns: DataTableColumn<AdminCreditPackage>[] = [
    {
      id: 'amount',
      header: 'Giá',
      cell: ({ amount }) => formatVnd(amount),
    },
    {
      id: 'bonus',
      header: 'Tặng thêm',
      wideOnly: true,
      cell: ({ bonusPercent }) =>
        bonusPercent > 0 ? `${bonusPercent}%` : 'Không',
    },
    {
      id: 'points',
      header: 'Credit nhận được',
      cell: ({ points }) => <Credit amount={points} />,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: ({ status }) => <StatusBadge status={status} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (item) => {
        const isActive = item.status === CREDIT_PACKAGE_STATUS.ACTIVE
        return (
          <RowActions
            ariaLabel={`Tùy chọn của gói ${formatVnd(item.amount)}`}
            items={[
              {
                label: 'Sửa',
                icon: Pencil,
                permission: PERMISSION.CREDIT_PACKAGE.UPDATE,
                onClick: () => openForm(item),
              },
              {
                label: isActive ? 'Tạm dừng' : 'Kích hoạt',
                icon: isActive ? Pause : Play,
                permission: PERMISSION.CREDIT_PACKAGE.UPDATE,
                onClick: () => statusAction.request(item),
              },
              {
                label: 'Xóa bản nháp',
                icon: Trash2,
                permission: PERMISSION.CREDIT_PACKAGE.DELETE,
                variant: 'destructive',
                hidden: item.status !== CREDIT_PACKAGE_STATUS.DRAFT,
                onClick: () => deleteAction.request(item),
              },
            ]}
          />
        )
      },
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Gói credit'
        description='Gói đang hoạt động thì hiện trên trang nạp.'
        actions={
          <HasPermission permission={PERMISSION.CREDIT_PACKAGE.CREATE}>
            <Button size='touch' onClick={() => openForm(null)}>
              <Plus />
              Tạo gói
            </Button>
          </HasPermission>
        }
      />

      <DataTable
        columns={columns}
        data={packages}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        skeletonRows={4}
        noun='gói credit'
        emptyIcon={<Coins />}
        emptyDescription='Tạo gói đầu tiên để người học nạp được credit.'
      />

      <CreditPackageFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        item={editing}
      />
      <ConfirmDialog {...statusAction.confirmProps} />
      <ConfirmDialog {...deleteAction.confirmProps} />
    </div>
  )
}
