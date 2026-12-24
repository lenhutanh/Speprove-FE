import {
  NOTIFICATION_LIST_PATH,
  NOTIFICATION_TARGETS,
} from '@/features/notification/notification.constants'

type FirebaseWebConfig = {
  apiKey: string
  projectId: string
  messagingSenderId: string
  appId: string
}

export function buildServiceWorker(
  config: FirebaseWebConfig,
  sdkVersion: string,
): string {
  const sdkUrl = `https://www.gstatic.com/firebasejs/${sdkVersion}`

  return `const targets = ${JSON.stringify(NOTIFICATION_TARGETS)}
const fallback = ${JSON.stringify(NOTIFICATION_LIST_PATH)}

// Must be added before firebase.messaging(): the SDK listener stops the event
self.addEventListener('notificationclick', (event) => {
  const message = event.notification.data && event.notification.data.FCM_MSG
  if (!message) return
  event.stopImmediatePropagation()
  event.notification.close()

  const data = message.data || {}
  const path = (targets[data.type] || fallback).replace(
    /\\{(\\w+)\\}/g,
    (_, field) => encodeURIComponent(data[field] || ''),
  )
  const url = new URL(path, self.location.origin).href
  const open = () => self.clients.openWindow(url)

  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(([client]) =>
      client
        ? client.focus().then(() => client.navigate(url)).catch(open)
        : open(),
    ),
  )
})

importScripts('${sdkUrl}/firebase-app-compat.js')
importScripts('${sdkUrl}/firebase-messaging-compat.js')

firebase.initializeApp(${JSON.stringify(config)})
firebase.messaging()
`
}
