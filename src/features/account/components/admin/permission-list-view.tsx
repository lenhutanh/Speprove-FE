'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { ToneBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { DEFAULT_PAGE_SIZE } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useQueryParams } from '@/hooks'
import { paginate } from '@/utils/paginate.util'
import { KeyRound, Pencil, Plus, Tag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAdminPermissionGroupListQuery } from '../../account.query'
import { usePermissionDeleteAction } from '../../hooks/use-permission-actions'
import type {
  AdminPermissionGroup,
  PermissionItem,
} from '../../permission.type'
import { PermissionFormDialog } from './permission-form-dialog'
import { PermissionSectionsDialog } from './permission-sections-dialog'

const FILTER_KEYS = ['search', 'section', 'status'] as const

const USE_STATUS = { USED: 'USED', UNUSED: 'UNUSED' } as const
const USE_STATUS_OPTIONS = [
  { value: USE_STATUS.USED, label: 'Đang dùng' },
  { value: USE_STATUS.UNUSED, label: 'Chưa dùng' },
]

type PermissionRow = PermissionItem & {
  section: Pick<AdminPermissionGroup, 'id' | 'name'>
}

/** The backend answers the whole catalogue, so it is filtered here. */
const usePermissionRows = (sections: AdminPermissionGroup[]) => {
  const { paramsObj } = useQueryParams()
  const search = paramsObj.search?.trim().toLowerCase() ?? ''
  const { section: sectionId, status } = paramsObj

  const rows = sections
    .filter(({ id }) => !sectionId || id === sectionId)
    .flatMap(({ id, name, permissions }) =>
      permissions.map((permission): PermissionRow => ({
        ...permission,
        section: { id, name },
      })),
    )
    .filter(
      ({ name, code, inUse }) =>
        (name.toLowerCase().includes(search) ||
          code.toLowerCase().includes(search)) &&
        (status !== USE_STATUS.USED || inUse) &&
        (status !== USE_STATUS.UNUSED || !inUse),
    )

  return paginate(rows, parsePage(paramsObj.page) ?? 1, DEFAULT_PAGE_SIZE)
}

export function PermissionListView() {
  const { data, isLoading, isError, refetch } =
    useAdminPermissionGroupListQuery()
  const sections = data?.data ?? []
  const { data: rows, meta } = usePermissionRows(sections)
  const { request, confirmProps } = usePermissionDeleteAction()

  const [sectionsOpen, setSectionsOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<PermissionRow | null>(null)

  const openForm = (permission: PermissionRow | null) => {
    setEditing(permission)
    setFormOpen(true)
  }

  const columns: DataTableColumn<PermissionRow>[] = [
    {
      id: 'permission',
      header: 'Quyền',
      cell: ({ name, code }) => (
        <>
          <p>{name}</p>
          <p className='text-muted-foreground text-sm font-normal wrap-anywhere'>
            {code}
          </p>
        </>
      ),
    },
    {
      id: 'section',
      header: 'Mục',
      wideOnly: true,
      cell: ({ section }) => section.name,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: ({ inUse }) => (
        <ToneBadge tone={inUse ? 'good' : 'quiet'}>
          {inUse ? 'Đang dùng' : 'Chưa dùng'}
        </ToneBadge>
      ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (permission) => (
        <RowActions
          ariaLabel={`Tùy chọn của ${permission.code}`}
          items={[
            {
              label: 'Sửa',
              icon: Pencil,
              permission: PERMISSION.PERMISSION.UPDATE,
              onClick: () => openForm(permission),
            },
            {
              label: permission.inUse
                ? 'Đang dùng, chưa xóa được'
                : 'Xóa quyền',
              icon: Trash2,
              permission: PERMISSION.PERMISSION.DELETE,
              variant: 'destructive',
              disabled: permission.inUse,
              onClick: () => request(permission),
            },
          ]}
        />
      ),
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Quyền hạn'
        description='Danh mục quyền của hệ thống. Chọn quyền cho từng nhóm thì vào Nhóm quyền.'
        actions={
          <>
            <HasPermission
              permission={[
                PERMISSION.PERMISSION_GROUP.CREATE,
                PERMISSION.PERMISSION_GROUP.UPDATE,
                PERMISSION.PERMISSION_GROUP.DELETE,
              ]}
              mode='any'
            >
              <Button
                variant='outline'
                size='touch'
                onClick={() => setSectionsOpen(true)}
              >
                <Tag />
                Sửa các mục
              </Button>
            </HasPermission>
            <HasPermission permission={PERMISSION.PERMISSION.CREATE}>
              <Button size='touch' onClick={() => openForm(null)}>
                <Plus />
                Thêm quyền
              </Button>
            </HasPermission>
          </>
        }
      />

      <FilterBar searchPlaceholder='Tìm theo tên hoặc mã'>
        <FilterSelect
          param='section'
          label='Mục'
          allLabel='Mọi mục'
          options={sections.map(({ id, name }) => ({ value: id, label: name }))}
        />
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={USE_STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={rows}
        meta={meta}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='quyền'
        filterKeys={FILTER_KEYS}
        emptyIcon={<KeyRound />}
      />

      <PermissionSectionsDialog
        open={sectionsOpen}
        onOpenChange={setSectionsOpen}
        sections={sections}
      />
      <PermissionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        permission={editing}
        sections={sections}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}
