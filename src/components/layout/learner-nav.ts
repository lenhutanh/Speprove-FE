import route from '@/routes'
import { BookOpen, Route, Timer, Users, type LucideIcon } from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  /** Used in the bottom bar, where there is room for two short words */
  shortLabel?: string
  icon: LucideIcon
}

export const PATH_NAV: NavItem[] = [
  { href: route.learningPath, label: 'Lộ trình', icon: Route },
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

export function isActivePath(pathname: string, href: string): boolean {
  if (href === route.home) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
