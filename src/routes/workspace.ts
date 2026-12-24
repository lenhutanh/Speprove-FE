import route from '@/routes'
import { matchesRoute } from '@/routes/private-path'
import type { UserResType } from '@/types'

type Member = Pick<UserResType, 'group'>

/** Signing in and signing up, open to everyone whatever their workspace is */
export const AUTH_PATHS: readonly string[] = [
  route.login,
  route.register,
  route.forgotPassword,
  route.verifyOtp,
  route.resetPassword,
  route.authCallback,
]

export const isStaff = (user: Member | null): boolean =>
  Boolean(user?.group?.permissions?.length)

export const getStartPath = (user: Member): string =>
  isStaff(user) ? route.admin : route.learningPath

/** Staff work in the admin pages only, learners everywhere else. */
export const isInWorkspace = (user: Member, pathname: string): boolean =>
  isStaff(user) === matchesRoute(pathname, route.admin)
