import { PERMISSION } from '@/constants/permission'
import route from '@/routes'
import {
  BookText,
  CalendarRange,
  ChartColumn,
  Coins,
  CreditCard,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  MessageSquareQuote,
  ShieldCheck,
  Tag,
  Users,
  Volume2,
  type LucideIcon,
} from 'lucide-react'

export interface AdminNavItem {
  title: string
  href: string
  icon: LucideIcon
  permission?: string | readonly string[]
}

export interface AdminNavGroup {
  label: string
  items: AdminNavItem[]
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Tổng quan',
    items: [
      {
        title: 'Dashboard',
        href: route.admin,
        icon: LayoutDashboard,
      },
      {
        title: 'Phân tích học tập',
        href: route.adminAnalytics,
        icon: ChartColumn,
        permission: PERMISSION.ATTEMPT.LIST,
      },
    ],
  },
  {
    label: 'Nội dung',
    items: [
      {
        title: 'Forecast',
        href: route.adminForecasts,
        icon: CalendarRange,
        permission: PERMISSION.FORECAST.LIST,
      },
      {
        title: 'Chủ đề',
        href: route.adminTopics,
        icon: FolderKanban,
        permission: PERMISSION.TOPIC.LIST,
      },
      {
        title: 'Câu hỏi',
        href: route.adminQuestions,
        icon: MessageSquareQuote,
        permission: PERMISSION.QUESTION.LIST,
      },
      {
        title: 'Từ vựng',
        href: route.adminVocabularies,
        icon: BookText,
        permission: PERMISSION.VOCABULARY.LIST,
      },
      {
        title: 'Giọng đọc',
        href: route.adminVoices,
        icon: Volume2,
        permission: PERMISSION.VOICE.LIST,
      },
    ],
  },
  {
    label: 'Người dùng và quyền',
    items: [
      {
        title: 'Tài khoản',
        href: route.adminAccounts,
        icon: Users,
        permission: PERMISSION.ACCOUNT.LIST,
      },
      {
        title: 'Nhóm quyền',
        href: route.adminGroups,
        icon: ShieldCheck,
        permission: PERMISSION.GROUP.LIST,
      },
      {
        title: 'Quyền hạn',
        href: route.adminPermissions,
        icon: KeyRound,
        permission: PERMISSION.PERMISSION_GROUP.LIST,
      },
    ],
  },
  {
    label: 'Tài chính',
    items: [
      {
        title: 'Gói credit',
        href: route.adminCreditPackages,
        icon: Coins,
        permission: PERMISSION.CREDIT_PACKAGE.LIST,
      },
      {
        title: 'Bảng giá',
        href: route.adminPricing,
        icon: Tag,
        permission: PERMISSION.PRICING.UPDATE,
      },
      {
        title: 'Giao dịch',
        href: route.adminPayments,
        icon: CreditCard,
        permission: PERMISSION.PAYMENT.LIST,
      },
    ],
  },
]

/** Dashboard is the root of every address, so it matches only itself. */
export const isActiveNavItem = (pathname: string, href: string) =>
  pathname === href || (href !== route.admin && pathname.startsWith(`${href}/`))
