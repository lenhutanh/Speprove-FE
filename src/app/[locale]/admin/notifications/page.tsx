import { PageHeader } from '@/components/shared/page-header'
import NotificationTab from '@/features/notification/components/notification-tab'

export default function AdminNotificationsPage() {
  return (
    <div className='max-w-3xl min-w-0 space-y-5'>
      <PageHeader
        title='Thông báo'
        description='Những việc hệ thống báo riêng cho bạn, theo quyền của nhóm.'
      />
      <div className='bg-card rounded-xl border p-4 sm:p-5'>
        <NotificationTab />
      </div>
    </div>
  )
}
