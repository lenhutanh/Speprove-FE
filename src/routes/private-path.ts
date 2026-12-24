import route from '.'

const PRIVATE_PATHS = [
  route.onboarding,
  route.learningPath,
  route.account,
  route.payment,
  route.admin,
]

/** The list is open to everyone, what is below it is not. */
const PRIVATE_CHILDREN = [`${route.mockTest}/`, `${route.voiceRooms}/`]

export const matchesRoute = (pathname: string, basePath: string): boolean =>
  pathname === basePath || pathname.startsWith(`${basePath}/`)

export const isPrivatePath = (pathname: string): boolean =>
  PRIVATE_PATHS.some((path) => matchesRoute(pathname, path)) ||
  PRIVATE_CHILDREN.some((prefix) => pathname.startsWith(prefix))
