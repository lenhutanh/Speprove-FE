import route from '@/routes'
import {
  BookOpen,
  ChartLine,
  Route,
  Timer,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  /** Used in the bottom bar, where there is room for two short words */
  shortLabel?: string
  icon: LucideIcon
}

export const PATH_NAV: NavItem[] = [
  { href: route.learningPath, label: 'Lộ trình', icon: Route },
  { href: route.progress, label: 'Tiến bộ', icon: ChartLine },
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

/** These pages have an entry of their own for what is below them. */
const EXACT_PATHS: string[] = [route.home, route.learningPath]

export function isActivePath(pathname: string, href: string): boolean {
  if (EXACT_PATHS.includes(href)) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
