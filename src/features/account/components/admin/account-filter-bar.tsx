'use client'

import { FilterBar } from '@/components/shared/filter-bar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ACCOUNT_STATUS } from '@/features/account/account.constants'
import { useAdminGroupListQuery } from '../../account.query'
import { ALL_FILTER, useAccountFilters } from '../../hooks/use-account-filters'

const STATUS_LABEL = {
  [ACCOUNT_STATUS.ACTIVE]: 'Hoạt động',
  [ACCOUNT_STATUS.LOCKED]: 'Đã khóa',
} as const

interface AccountFilterBarProps {
  filters: ReturnType<typeof useAccountFilters>
  canListGroups: boolean
}

export function AccountFilterBar({
  filters,
  canListGroups,
}: AccountFilterBarProps) {
  const { query, setFilter } = filters
  const groups = useAdminGroupListQuery(canListGroups).data?.data ?? []

  return (
    <FilterBar searchPlaceholder='Tìm theo email hoặc tên...'>
      <Select
        value={query.status ?? ALL_FILTER}
        onValueChange={(value) => setFilter('status', value)}
      >
        <SelectTrigger className='w-44' aria-label='Trạng thái'>
          <SelectValue placeholder='Trạng thái' />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_FILTER}>Tất cả trạng thái</SelectItem>
          {Object.values(ACCOUNT_STATUS).map((status) => (
            <SelectItem key={status} value={status}>
              {STATUS_LABEL[status]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {canListGroups && (
        <Select
          value={query.groupId ?? ALL_FILTER}
          onValueChange={(value) => setFilter('groupId', value)}
        >
          <SelectTrigger className='w-48' aria-label='Nhóm'>
            <SelectValue placeholder='Nhóm' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_FILTER}>Tất cả nhóm</SelectItem>
            {groups.map((group) => (
              <SelectItem key={group.id} value={group.id}>
                {group.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </FilterBar>
  )
}
