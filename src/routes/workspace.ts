import route from '@/routes'
import { matchesRoute } from '@/routes/private-path'
import type { UserResType } from '@/types'

type Member = Pick<UserResType, 'group'>

const SIGN_IN_PATHS = [
  route.login,
  route.register,
  route.forgotPassword,
  route.verifyOtp,
  route.resetPassword,
]

/** Pages for guests: a signed-in person belongs in their workspace */
export const GUEST_PATHS: readonly string[] = [route.home, ...SIGN_IN_PATHS]

/** Signing in and signing up, whatever workspace the person ends in */
export const AUTH_PATHS: readonly string[] = [
  ...SIGN_IN_PATHS,
  route.authCallback,
]

export const isStaff = (user: Member | null): boolean =>
  Boolean(user?.group?.permissions?.length)

export const getStartPath = (user: Member): string =>
  isStaff(user) ? route.admin : route.learningPath

/** Staff work in the admin pages only, learners everywhere else but the landing page. */
export const isInWorkspace = (user: Member, pathname: string): boolean =>
  pathname !== route.home &&
  isStaff(user) === matchesRoute(pathname, route.admin)
