import type { CreditLogItem } from './credit-log.type'

export const CREDIT_LOG_KIND_LABEL: Record<CreditLogItem['refType'], string> = {
  payment: 'Nạp credit',
  usage: 'Sử dụng',
  refund: 'Hoàn credit',
  manual: 'Khác',
}
