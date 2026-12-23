import { DEFAULT_PAGE_SIZE } from '@/constants'
import { ACCOUNT_STATUS } from '@/features/account/account.constants'
import { useQueryParams } from '@/hooks'
import type { AccountListQuery } from '../account.type'

export const ALL_FILTER = 'ALL'

export const useAccountFilters = () => {
  const { paramsObj, setQueryParams } = useQueryParams()

  const search = paramsObj.search?.trim() || undefined
  const status = Object.values(ACCOUNT_STATUS).find(
    (item) => item === paramsObj.status,
  )
  const groupId = paramsObj.groupId || undefined
  const page = Number(paramsObj.page)

  const query: AccountListQuery = {
    search,
    status,
    groupId,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
    limit: DEFAULT_PAGE_SIZE,
  }

  const setFilter = (key: 'status' | 'groupId', value: string) =>
    setQueryParams(
      { [key]: value === ALL_FILTER ? null : value },
      { replace: true },
    )

  return {
    query,
    hasFilter: Boolean(search || status || groupId),
    setFilter,
  }
}
