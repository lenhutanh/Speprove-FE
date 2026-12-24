import type { AccountTabKey } from '@/features/account/account.constants'
import CreditLogTab from '@/features/billing/components/credit-log-tab'
import NotificationTab from '@/features/notification/components/notification-tab'
import MockTestHistoryTab from '@/features/practice/components/history/mock-test-history-tab'
import VoiceSettingTab from '@/features/voice/components/voice-setting-tab'
import { useAuth } from '@/hooks'
import type { ComponentType } from 'react'
import ChangePasswordTab from './change-password-tab'
import ProfileTab from './profile-tab'
import SetPasswordTab from './set-password-tab'
import SoundSettingTab from './sound-setting-tab'

const CONTENT: Record<AccountTabKey, ComponentType> = {
  profile: ProfileTab,
  'credit-log': CreditLogTab,
  'mock-test-history': MockTestHistoryTab,
  notifications: NotificationTab,
  'voice-setting': VoiceSettingTab,
  'mic-setting': SoundSettingTab,
  'change-password': PasswordTab,
}

export default function AccountContent({ tab }: { tab: AccountTabKey }) {
  const Content = CONTENT[tab]
  return <Content />
}

function PasswordTab() {
  return useAuth().user?.hasPassword ? (
    <ChangePasswordTab />
  ) : (
    <SetPasswordTab />
  )
}
