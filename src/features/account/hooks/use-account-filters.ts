import { DEFAULT_PAGE_SIZE } from '@/constants'
import { ACCOUNT_STATUS } from '@/features/account/account.constants'
import { parsePage } from '@/features/question-bank/question-bank.util'
import { useQueryParams } from '@/hooks'
import type { AccountListQuery } from '../account.type'

export const ACCOUNT_FILTER_KEYS = ['search', 'groupId', 'status'] as const

export const useAccountFilters = (): AccountListQuery => {
  const { paramsObj } = useQueryParams()

  return {
    search: paramsObj.search?.trim() || undefined,
    status: Object.values(ACCOUNT_STATUS).find(
      (item) => item === paramsObj.status,
    ),
    groupId: paramsObj.groupId || undefined,
    page: parsePage(paramsObj.page),
    limit: DEFAULT_PAGE_SIZE,
  }
}
