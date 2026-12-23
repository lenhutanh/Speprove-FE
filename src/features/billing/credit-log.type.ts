export interface CreditLogItem {
  id: string
  type: 'plus' | 'minus'
  amount: number
  description: string
  descriptionKey?: string
  descriptionMetadata?: Record<string, unknown>
  refType: 'payment' | 'usage' | 'refund' | 'manual'
  refId?: string
  balanceBefore: number
  balanceAfter: number
  createdAt: string
}

export type CreditLogQueryParams = {
  page?: number
  limit?: number
  search?: string
  refType?: string
  type?: string
  sortOrder?: 'asc' | 'desc'
  [key: string]: string | number | boolean | null | undefined
}

export interface AdminCreditLogItem extends CreditLogItem {
  actor: { id: string; fullName: string | null } | null
  orderCode: number | null
}

export type AdminCreditLogQuery = {
  userId: string
  search?: string
  refType?: CreditLogItem['refType']
  page?: number
  limit?: number
}
