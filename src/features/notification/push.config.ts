import envConfig from '@/config/env'

const {
  NEXT_PUBLIC_FIREBASE_API_KEY: apiKey,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: messagingSenderId,
  NEXT_PUBLIC_FIREBASE_APP_ID: appId,
  NEXT_PUBLIC_FIREBASE_VAPID_KEY: vapidKey,
} = envConfig

export const pushConfig =
  apiKey && projectId && messagingSenderId && appId && vapidKey
    ? {
        firebase: { apiKey, projectId, messagingSenderId, appId },
        vapidKey,
      }
    : null
