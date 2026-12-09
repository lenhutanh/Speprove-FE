const STORAGE_PREFIX = 'speprove_otp_cooldown'

const getStorageKey = (target: string, email: string) =>
  `${STORAGE_PREFIX}:${target}:${email.toLowerCase().trim()}`

export function saveOtpCooldown(
  target: string,
  email: string,
  cooldownSeconds: number,
): number {
  const endTime = Date.now() + Math.max(0, cooldownSeconds) * 1000
  if (typeof window !== 'undefined' && cooldownSeconds > 0) {
    try {
      window.sessionStorage.setItem(
        getStorageKey(target, email),
        String(endTime),
      )
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }
  return Math.max(0, Math.ceil((endTime - Date.now()) / 1000))
}

export function readOtpCooldownRemaining(
  target: string,
  email: string,
): number {
  if (typeof window === 'undefined' || !email || !target) return 0
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(target, email))
    if (!raw) return 0
    const endTime = Number(raw)
    if (!Number.isFinite(endTime)) return 0
    const remaining = Math.ceil((endTime - Date.now()) / 1000)
    if (remaining <= 0) {
      window.sessionStorage.removeItem(getStorageKey(target, email))
      return 0
    }
    return remaining
  } catch {
    return 0
  }
}
