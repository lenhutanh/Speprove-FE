import { getApiBaseUrl } from '@/config/env'
import { storePendingReturnUrl } from './safe-redirect.util'

/** Leaves for Google. The callback page then opens `returnUrl`. */
export function signInWithGoogle(returnUrl: string | null): void {
  storePendingReturnUrl(returnUrl)
  window.location.href = `${getApiBaseUrl()}/v1/auth/google`
}
