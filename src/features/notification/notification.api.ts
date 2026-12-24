import {
  NotificationItem,
  NotificationListParams,
  RegisterDeviceBody,
} from '@/features/notification/notification.type'
import { apiClient } from '@/lib/api-client'
import { ApiResponse } from '@/types'

const notificationApiRequest = {
  getList: (params: NotificationListParams) =>
    apiClient.get<ApiResponse<NotificationItem[]>>('/v1/notification', {
      params,
    }),
  getUnreadCount: () =>
    apiClient.get<ApiResponse<{ count: number }>>(
      '/v1/notification/unread-count',
    ),
  markAsRead: (id: string) =>
    apiClient.patch<ApiResponse<NotificationItem>>(
      '/v1/notification/:id/read',
      undefined,
      { pathParams: { id } },
    ),
  markAllAsRead: () =>
    apiClient.patch<ApiResponse<unknown>>('/v1/notification/read-all'),
  registerDevice: (body: RegisterDeviceBody) =>
    apiClient.post<ApiResponse<unknown>>('/v1/notification/device-token', body),
  removeDevice: (body: Pick<RegisterDeviceBody, 'fid'>) =>
    apiClient.delete<ApiResponse<unknown>>('/v1/notification/device-token', {
      body,
    }),
}

export default notificationApiRequest
