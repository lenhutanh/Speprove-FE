import type { AccountTabKey } from '@/features/account/account.constants'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import {
  Bell,
  ChevronRight,
  CircleUserRound,
  History,
  LockKeyhole,
  Mic,
  ReceiptText,
  Volume2,
  type LucideIcon,
} from 'lucide-react'

const SECTIONS: { key: AccountTabKey; label: string; icon: LucideIcon }[] = [
  { key: 'profile', label: 'Hồ sơ', icon: CircleUserRound },
  { key: 'credit-log', label: 'Lịch sử credit', icon: ReceiptText },
  { key: 'mock-test-history', label: 'Lịch sử thi thử', icon: History },
  { key: 'notifications', label: 'Thông báo', icon: Bell },
  { key: 'voice-setting', label: 'Giọng đọc', icon: Volume2 },
  { key: 'mic-setting', label: 'Micro và loa', icon: Mic },
  { key: 'change-password', label: 'Mật khẩu', icon: LockKeyhole },
]

export function AccountSections({ active }: { active: AccountTabKey }) {
  return (
    <nav aria-label='Mục tài khoản' className='flex flex-col gap-1'>
      {SECTIONS.map(({ key, label, icon: Icon }) => (
        <Link
          key={key}
          href={`${route.account}?tab=${key}`}
          aria-current={key === active ? 'page' : undefined}
          className={cn(
            'hover:bg-accent focus-visible:ring-ring flex min-h-13 items-center gap-3 rounded-xl px-3.5 outline-none focus-visible:ring-[3px]',
            key === active &&
              'lg:bg-mint-strong lg:text-mint-foreground lg:font-bold',
          )}
        >
          <Icon aria-hidden className='size-5.5' />
          <span className='flex-1'>{label}</span>
          <ChevronRight
            aria-hidden
            className='text-muted-foreground size-5 lg:hidden'
          />
        </Link>
      ))}
    </nav>
  )
}
