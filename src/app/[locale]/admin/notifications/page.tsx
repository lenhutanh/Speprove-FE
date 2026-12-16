'use client'

import { PageHeader } from '@/components/shared/page-header'
import NotificationTab from '@/features/notification/components/notification-tab'

export default function AdminNotificationsPage() {
  return (
    <div className='max-w-3xl space-y-6'>
      <PageHeader
        title='Thông báo'
        description='Theo dõi thông báo và cập nhật từ hệ thống.'
      />
      <NotificationTab />
    </div>
  )
}
