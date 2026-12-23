'use client'

import { PageHeader } from '@/components/shared/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ChangePasswordTab from '@/features/account/components/change-password-tab'
import ProfileTab from '@/features/account/components/profile-tab'
import SetPasswordTab from '@/features/account/components/set-password'
import { useAuth, useQueryParams } from '@/hooks'
import { useSearchParams } from 'next/navigation'

export default function AdminAccountPage() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const { setQueryParams } = useQueryParams()

  const activeTab =
    searchParams.get('tab') === 'password' ? 'password' : 'profile'
  const hasPassword = Boolean(user?.hasPassword)

  return (
    <div className='max-w-2xl space-y-6'>
      <PageHeader
        title='Tài khoản'
        description='Quản lý thông tin cá nhân và mật khẩu.'
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) =>
          setQueryParams({ tab: value === 'profile' ? null : value })
        }
        className='space-y-4'
      >
        <TabsList>
          <TabsTrigger value='profile'>Hồ sơ</TabsTrigger>
          <TabsTrigger value='password'>
            {hasPassword ? 'Đổi mật khẩu' : 'Đặt mật khẩu'}
          </TabsTrigger>
        </TabsList>

        <Card>
          <CardContent className='pt-6'>
            <TabsContent value='profile'>
              <ProfileTab showStudyGoal={false} />
            </TabsContent>
            <TabsContent value='password'>
              {hasPassword ? <ChangePasswordTab /> : <SetPasswordTab />}
            </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  )
}
