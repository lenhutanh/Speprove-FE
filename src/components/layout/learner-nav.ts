import route from '@/routes'
import {
  BookOpen,
  Route,
  Timer,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavLink {
  href: string
  label: string
}

export interface NavItem extends NavLink {
  /** Used in the bottom bar, where there is room for two short words */
  shortLabel?: string
  icon: LucideIcon
}

export const PATH_NAV: NavItem[] = [
  { href: route.learningPath, label: 'Lộ trình', icon: Route },
  { href: route.progress, label: 'Tiến bộ', icon: TrendingUp },
]

export const PRACTICE_NAV: NavItem[] = [
  { href: route.forecast, label: 'Forecast', icon: BookOpen },
  { href: route.mockTest, label: 'Thi thử', icon: Timer },
  {
    href: route.voiceRooms,
    label: 'Phòng luyện nói',
    shortLabel: 'Phòng nói',
    icon: Users,
  },
]

/** The place of the prices on the landing page */
export const PRICING_ID = 'bang-gia'

/** For the header and the footer, which have no icons */
export const PRICING_NAV: NavLink = {
  href: `${route.home}#${PRICING_ID}`,
  label: 'Bảng giá',
}

/** These pages have an entry of their own for what is below them. */
const EXACT_PATHS: string[] = [route.home, route.learningPath]

export function isActivePath(pathname: string, href: string): boolean {
  if (EXACT_PATHS.includes(href)) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
