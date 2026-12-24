export const BANK_BIN_MAP: Record<string, string> = {
  '970422': 'MB Bank',
  '970415': 'Vietinbank',
  '970436': 'Vietcombank',
  '970418': 'BIDV',
  '970407': 'Techcombank',
  '970432': 'VPBank',
  '970423': 'TPBank',
  '970431': 'Eximbank',
}

export const PAYMENT_METHOD = {
  BANK_TRANSFER: 'bank_transfer',
} as const

export type PaymentMethodType =
  (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD]

export const PAYMENT_METHOD_LABEL: Record<PaymentMethodType, string> = {
  [PAYMENT_METHOD.BANK_TRANSFER]: 'Chuyển khoản',
}

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  CANCELED: 'canceled',
  EXPIRED: 'expired',
} as const

export const PAYMENT_STATUS_OPTIONS = [
  { value: PAYMENT_STATUS.PENDING, label: 'Đang chờ' },
  { value: PAYMENT_STATUS.SUCCESS, label: 'Thành công' },
  { value: PAYMENT_STATUS.EXPIRED, label: 'Hết hạn' },
  { value: PAYMENT_STATUS.CANCELED, label: 'Đã hủy' },
] as const

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]

export const RECHECK_RESULT = {
  SETTLED: 'settled',
  CLOSED: 'closed',
  UNCHANGED: 'unchanged',
} as const

export type RecheckResult = (typeof RECHECK_RESULT)[keyof typeof RECHECK_RESULT]
