export const formatNumber = (value: number) => value.toLocaleString('vi-VN')

export const formatVnd = (amount: number) => `${formatNumber(amount)}đ`
