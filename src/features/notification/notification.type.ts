export type NotificationItem = {
  id: string
  type: string
  title: string
  body: string
  refType?: string
  refId?: string
  refCode?: string
  readAt: string | null
  createdAt: string
}

export type NotificationListParams = {
  page: number
  limit: number
  unreadOnly?: boolean
}

export type RegisterDeviceBody = {
  fid: string
  platform: 'WEB'
}
