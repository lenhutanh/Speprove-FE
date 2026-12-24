import route from '@/routes'

export const verifyOtpPath = (email: string, target: string): string =>
  `${route.verifyOtp}?${new URLSearchParams({ email, target })}`
