import {
  ACCOUNT_PERMISSION,
  GROUP_PERMISSION,
} from '@/features/account/account.constants'
import { CREDIT_PACKAGE_PERMISSION } from '@/features/billing/credit-package.constants'
import { PRICING_PERMISSION } from '@/features/billing/pricing.constants'
import { FORECAST_PERMISSION } from '@/features/forecast/forecast.constants'
import {
  QUESTION_PERMISSION,
  TOPIC_PERMISSION,
} from '@/features/question-bank/question-bank.constants'
import { VOCABULARY_PERMISSION } from '@/features/vocabulary/vocabulary.constants'
import { VOICE_PERMISSION } from '@/features/voice/voice.constants'
import route from '@/routes'
import {
  BookText,
  CalendarRange,
  Coins,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  MessageSquareQuote,
  Radio,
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
  disabled?: boolean
}

export interface AdminNavGroup {
  label: string
  items: AdminNavItem[]
}

export const ADMIN_EXTRA_PAGES: Pick<AdminNavItem, 'title' | 'href'>[] = [
  { title: 'Tài khoản', href: route.adminAccount },
  { title: 'Thông báo', href: route.adminNotifications },
]

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Tổng quan',
    items: [
      {
        title: 'Dashboard',
        href: route.admin,
        icon: LayoutDashboard,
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
        permission: FORECAST_PERMISSION.LIST,
      },
      {
        title: 'Chủ đề',
        href: route.adminTopics,
        icon: FolderKanban,
        permission: TOPIC_PERMISSION.LIST,
      },
      {
        title: 'Câu hỏi',
        href: route.adminQuestions,
        icon: MessageSquareQuote,
        permission: QUESTION_PERMISSION.LIST,
      },
      {
        title: 'Từ vựng',
        href: route.adminVocabularies,
        icon: BookText,
        permission: VOCABULARY_PERMISSION.LIST,
      },
      {
        title: 'Giọng đọc',
        href: route.adminVoices,
        icon: Volume2,
        permission: VOICE_PERMISSION.LIST,
      },
    ],
  },
  {
    label: 'Người dùng & Quyền',
    items: [
      {
        title: 'Tài khoản',
        href: route.adminAccounts,
        icon: Users,
        permission: ACCOUNT_PERMISSION.LIST,
        disabled: true,
      },
      {
        title: 'Nhóm quyền',
        href: route.adminGroups,
        icon: ShieldCheck,
        permission: GROUP_PERMISSION.LIST,
        disabled: true,
      },
    ],
  },
  {
    label: 'Tài chính & Vận hành',
    items: [
      {
        title: 'Gói Credit',
        href: route.adminCreditPackages,
        icon: Coins,
        permission: CREDIT_PACKAGE_PERMISSION.LIST,
      },
      {
        title: 'Bảng giá',
        href: route.adminPricing,
        icon: Tag,
        permission: PRICING_PERMISSION.UPDATE,
      },
      {
        title: 'Giao dịch',
        href: route.adminPayments,
        icon: CreditCard,
        disabled: true,
      },
      {
        title: 'Voice Rooms',
        href: route.adminVoiceRooms,
        icon: Radio,
        disabled: true,
      },
    ],
  },
]
