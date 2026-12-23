import { useAuth, usePermission } from '@/hooks'

export const useCanHold = () => {
  const { user } = useAuth()
  const { permissions } = usePermission()
  const isSuperAdmin = Boolean(user?.isSuperAdmin)

  return {
    isSuperAdmin,
    canHold: (codes: readonly string[]) =>
      isSuperAdmin || codes.every((code) => permissions.includes(code)),
  }
}
