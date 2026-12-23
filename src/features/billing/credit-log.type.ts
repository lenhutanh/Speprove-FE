export interface CreditLogItem {
  id: string
  type: 'plus' | 'minus'
  amount: number
  description: string
  descriptionKey?: string
  descriptionMetadata?: Record<string, unknown>
  refType: 'payment' | 'usage' | 'refund' | 'reward' | 'manual'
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
