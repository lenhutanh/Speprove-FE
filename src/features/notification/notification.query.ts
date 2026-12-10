import notificationApiRequest from '@/features/notification/notification.api'
import { NotificationListParams } from '@/features/notification/notification.type'
import { notificationKeys } from '@/queries/query-keys'
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

export const useUnreadCountQuery = (enabled: boolean) => {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => notificationApiRequest.getUnreadCount(),
    enabled,
  })
}

export const useNotificationListQuery = (params: NotificationListParams) => {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => notificationApiRequest.getList(params),
    placeholderData: keepPreviousData,
  })
}

export const useMarkAsReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notificationApiRequest.markAsRead(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export const useMarkAllAsReadMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => notificationApiRequest.markAllAsRead(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}
