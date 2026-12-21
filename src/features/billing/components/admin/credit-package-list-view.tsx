'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { CREDIT_PACKAGE_PERMISSION } from '@/features/billing/credit-package.constants'
import { useAdminCreditPackageListQuery } from '@/features/billing/credit-package.query'
import type { AdminCreditPackage } from '@/features/billing/credit-package.type'
import { useCreditPackageActions } from '@/features/billing/hooks/use-credit-package-actions'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { getCreditPackageColumns } from './credit-package-columns'
import { CreditPackageFormDialog } from './credit-package-form-dialog'

export function CreditPackageListView() {
  const { data, isLoading, isError, refetch } = useAdminCreditPackageListQuery()
  const packages = data?.data ?? []
  const { request, confirmProps } = useCreditPackageActions(packages)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCreditPackage | null>(null)

  const columns = getCreditPackageColumns({
    onEdit: (item) => {
      setEditing(item)
      setFormOpen(true)
    },
    onAction: request,
  })

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Gói Credit'
        description='Thêm gói nạp, đổi giá và phần tặng thêm, kích hoạt hoặc tạm dừng gói, xóa bản nháp. Học viên chỉ thấy các gói đang hoạt động.'
        actions={
          <HasPermission permission={CREDIT_PACKAGE_PERMISSION.CREATE}>
            <Button onClick={openCreate}>
              <Plus className='size-4' />
              Thêm gói
            </Button>
          </HasPermission>
        }
      />

      {isError ? (
        <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
          <p className='text-destructive mb-3 text-sm font-medium'>
            Không tải được danh sách gói credit
          </p>
          <Button onClick={() => refetch()} variant='outline' size='sm'>
            Thử lại
          </Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={packages}
          isLoading={isLoading}
          skeletonRows={4}
          emptyTitle='Chưa có gói credit nào'
          emptyDescription='Thêm gói đầu tiên để học viên có thể nạp credit.'
          getRowId={(item) => item.id}
        />
      )}

      <CreditPackageFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        item={editing}
      />

      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
