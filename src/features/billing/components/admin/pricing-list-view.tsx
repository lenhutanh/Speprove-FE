'use client'

import { Credit } from '@/components/shared/credit'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import { usePricingQuery } from '@/features/billing/pricing.query'
import type { PricingRule } from '@/features/billing/pricing.type'
import { nameRule, sortRules } from '@/features/billing/pricing.util'
import { Pencil, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { PricingEditDialog } from './pricing-edit-dialog'

export function PricingListView() {
  const { data, isLoading, isError, refetch } = usePricingQuery()
  const [editing, setEditing] = useState<PricingRule | null>(null)

  const columns: DataTableColumn<PricingRule>[] = [
    { id: 'name', header: 'Lượt', cell: nameRule },
    {
      id: 'points',
      header: 'Giá',
      cell: ({ points }) => <Credit amount={points} />,
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (rule) => (
        <HasPermission permission={PERMISSION.PRICING.UPDATE}>
          <Button
            variant='ghost'
            size='icon-touch'
            onClick={() => setEditing(rule)}
            aria-label={`Sửa giá ${nameRule(rule)}`}
          >
            <Pencil />
          </Button>
        </HasPermission>
      ),
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader title='Bảng giá' description='Số credit trừ cho mỗi lượt.' />

      <DataTable
        columns={columns}
        data={sortRules(data?.data ?? [])}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        skeletonRows={7}
        noun='mức giá'
        emptyIcon={<ReceiptText />}
      />

      <PricingEditDialog rule={editing} onClose={() => setEditing(null)} />
    </div>
  )
}
