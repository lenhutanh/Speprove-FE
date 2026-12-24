'use client'

import { PageHeader } from '@/components/shared/page-header'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { getGroupLabel } from '@/constants'
import { useAuth } from '@/hooks'
import type { UserResType } from '@/types'
import { LockKeyhole, Pencil } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { ChangeEmail } from '../change-email'
import ChangePasswordTab from '../change-password-tab'
import { PrivateFact } from '../private-fact'
import { ProfileForm } from '../profile-form'
import SetPasswordTab from '../set-password-tab'

type Screen = 'view' | 'edit' | 'email'

/** The account that is signed in to the admin pages. */
export function AdminProfileView() {
  const { user } = useAuth()

  return (
    <div className='max-w-3xl min-w-0 space-y-5'>
      <PageHeader
        title='Tài khoản của bạn'
        description='Tài khoản đang đăng nhập vào trang quản trị.'
      />
      {user && <Profile user={user} />}
    </div>
  )
}

function Profile({ user }: { user: UserResType }) {
  const [screen, setScreen] = useState<Screen>('view')
  const close = () => setScreen('view')

  if (screen === 'email') {
    return (
      <Panel>
        <ChangeEmail user={user} onClose={close} />
      </Panel>
    )
  }
  if (screen === 'edit') {
    return (
      <Panel>
        <ProfileForm
          user={user}
          withIntroduction={false}
          onChangeEmail={() => setScreen('email')}
          onClose={close}
        />
      </Panel>
    )
  }

  return (
    <>
      <Panel>
        <div className='flex flex-wrap items-center gap-4'>
          <UserAvatar
            name={user.fullName}
            src={user.avatarUrl}
            className='size-16 **:data-[slot=avatar-fallback]:text-xl'
          />
          <div className='min-w-40 flex-1'>
            <h2 className='text-xl font-bold wrap-anywhere'>{user.fullName}</h2>
            {user.group && (
              <p className='text-muted-foreground text-[15px]'>
                Nhóm {getGroupLabel(user.group.name)}
              </p>
            )}
          </div>
          <Button
            variant='outline'
            size='touch'
            onClick={() => setScreen('edit')}
          >
            <Pencil />
            Chỉnh sửa
          </Button>
        </div>
        <dl className='mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2'>
          <PrivateFact name='Email'>{user.email}</PrivateFact>
          <PrivateFact name='Số điện thoại'>
            {user.phone || 'Chưa có'}
          </PrivateFact>
        </dl>
      </Panel>
      <Password hasPassword={user.hasPassword} />
    </>
  )
}

function Password({ hasPassword }: { hasPassword: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const PasswordForm = hasPassword ? ChangePasswordTab : SetPasswordTab

  return (
    <Panel>
      {isOpen ? (
        <PasswordForm onClose={() => setIsOpen(false)} />
      ) : (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h2 className='text-lg font-bold'>Mật khẩu</h2>
          <Button
            variant='outline'
            size='touch'
            onClick={() => setIsOpen(true)}
          >
            <LockKeyhole />
            {hasPassword ? 'Đổi mật khẩu' : 'Đặt mật khẩu'}
          </Button>
        </div>
      )}
    </Panel>
  )
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <section className='bg-card rounded-xl border p-4 sm:p-5'>
      {children}
    </section>
  )
}
