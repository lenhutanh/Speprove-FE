'use client'

import { Separator } from '@/components/ui/separator'
import { AccountTabKey } from '@/features/account/account.constants'
import CreditLogTab from '@/features/billing/components/credit-log-tab'
import NotificationTab from '@/features/notification/components/notification-tab'
import MockTestHistoryTab from '@/features/practice/components/history/mock-test-history-tab'
import VoiceSettingTab from '@/features/voice/components/voice-setting-tab'
import { useTranslations } from 'next-intl'
import { getAccountTabs } from './account-sidebar'
import ChangePasswordTab from './change-password-tab'
import MicSettingTab from './mic-setting-tab'
import ProfileTab from './profile-tab'
import SetPasswordTab from './set-password'

type AccountContentProps = {
  activeTab: AccountTabKey
  hasPassword: boolean
}

export default function AccountContent({
  activeTab,
  hasPassword,
}: AccountContentProps) {
  const t = useTranslations('account.tabs')
  const accountTabs = getAccountTabs(hasPassword, {
    profile: t('profile'),
    changePassword: t('change_password'),
    setPassword: t('set_password'),
    voiceSetting: t('voice_setting'),
    mockTestHistory: t('mock_test_history'),
    micSetting: t('mic_setting'),
    creditLog: t('credit_log'),
    notifications: t('notifications'),
  })
  const currentTab = accountTabs.find((tab) => tab.key === activeTab)

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileTab />

      case 'change-password':
        return <ChangePasswordTab />

      case 'set-password':
        return <SetPasswordTab />

      case 'voice-setting':
        return <VoiceSettingTab />

      case 'mock-test-history':
        return <MockTestHistoryTab />

      case 'mic-setting':
        return <MicSettingTab />

      case 'credit-log':
        return <CreditLogTab />

      case 'notifications':
        return <NotificationTab />

      default:
        return null
    }
  }

  return (
    <div className='bg-card w-full flex-1 rounded-xl border'>
      <div className='px-4 py-4 sm:px-6'>
        <h1 className='text-xl font-semibold sm:text-2xl'>
          {currentTab?.label}
        </h1>
      </div>

      <Separator />

      <div className='p-4 sm:p-6'>{renderContent()}</div>
    </div>
  )
}
