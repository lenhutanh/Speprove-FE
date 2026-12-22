'use client'

import { logo } from '@/assets'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { PERMISSION } from '@/constants/permission'
import {
  PRICING_TYPE,
  PRICING_TYPE_LABEL,
} from '@/features/billing/pricing.constants'
import { usePricingQuery } from '@/features/billing/pricing.query'
import type { PricingRule, PricingType } from '@/features/billing/pricing.type'
import { pricingPartLabel, rulesOfType } from '@/features/billing/pricing.util'
import { Pencil } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { PricingEditDialog } from './pricing-edit-dialog'

const GROUPS: PricingType[] = [PRICING_TYPE.PRACTICE, PRICING_TYPE.MOCK]

export function PricingListView() {
  const { data, isLoading, isError, refetch } = usePricingQuery()
  const [editing, setEditing] = useState<PricingRule | null>(null)

  const rules = data?.data

  const titleOf = (rule: PricingRule) =>
    `${PRICING_TYPE_LABEL[rule.type]}, ${pricingPartLabel(rule.part)}`

  const columns: DataTableColumn<PricingRule>[] = [
    {
      id: 'index',
      header: '#',
      headerClassName: 'w-14 text-center',
      cellClassName: 'text-muted-foreground text-center',
      cell: (_, index) => index + 1,
    },
    {
      id: 'part',
      header: 'Phần',
      headerClassName: 'w-2/5',
      cell: (rule) => (
        <span className='font-medium'>{pricingPartLabel(rule.part)}</span>
      ),
    },
    {
      id: 'points',
      header: 'Giá',
      headerClassName: 'w-2/5',
      cellClassName: 'font-semibold tabular-nums',
      cell: (rule) => (
        <span className='inline-flex items-center gap-1.5'>
          <Image src={logo} alt='Credit' width={14} height={14} />
          {rule.points}
        </span>
      ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      headerClassName: 'w-16',
      cellClassName: 'text-right',
      cell: (rule) => (
        <HasPermission permission={PERMISSION.PRICING.UPDATE}>
          <Button
            variant='ghost'
            size='icon-sm'
            onClick={() => setEditing(rule)}
            aria-label={`Chỉnh sửa giá ${titleOf(rule)}`}
          >
            <Pencil className='size-4' />
          </Button>
        </HasPermission>
      ),
    },
  ]

  return (
    <div className='min-w-0 space-y-6'>
      <PageHeader
        title='Bảng giá'
        description='Số credit trừ cho mỗi lượt luyện tập và thi thử. Học viên luôn thấy đúng giá đang áp dụng.'
      />

      {isError ? (
        <div className='bg-card border-border flex flex-col items-center rounded-xl border p-8 text-center'>
          <p className='text-destructive mb-3 text-sm font-medium'>
            Không tải được bảng giá
          </p>
          <Button onClick={() => refetch()} variant='outline' size='sm'>
            Thử lại
          </Button>
        </div>
      ) : (
        <div className='grid items-start gap-6 lg:grid-cols-2'>
          {GROUPS.map((type) => (
            <section key={type} className='space-y-3'>
              <h2 className='text-lg font-semibold'>
                {PRICING_TYPE_LABEL[type]}
              </h2>
              <DataTable
                columns={columns}
                data={rulesOfType(rules, type)}
                isLoading={isLoading}
                skeletonRows={type === PRICING_TYPE.PRACTICE ? 3 : 4}
                emptyTitle='Chưa có giá nào'
                emptyDescription='Hãy chạy seed để tạo các mức giá mặc định.'
                getRowId={(rule) => rule.id}
              />
            </section>
          ))}
        </div>
      )}

      <PricingEditDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null)
        }}
        rule={editing}
        title={editing ? titleOf(editing) : ''}
      />
    </div>
  )
}
