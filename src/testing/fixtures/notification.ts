import { NotificationItem } from '@/features/notification/notification.type'

export const mockNotification: NotificationItem = {
  id: 'noti-1',
  type: 'payment_succeeded',
  title: 'Thanh toán thành công',
  body: 'Bạn đã được cộng 100 credit vào tài khoản.',
  refType: 'payment',
  refId: 'pay-1',
  readAt: null,
  createdAt: new Date().toISOString(),
}
