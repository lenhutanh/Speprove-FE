import { z } from 'zod'

const configSchema = z.object({
  NEXT_PUBLIC_NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  NEXT_PUBLIC_API_ENDPOINT_URL: z.url(),

  NEXT_PUBLIC_URL: z.url(),

  NEXT_PUBLIC_BACKEND_API_URL: z.url(),

  NEXT_PUBLIC_API_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(15_000),

  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: z.string().optional(),

  /** Where a learner can write to: a chat page or a `mailto:` address */
  NEXT_PUBLIC_SUPPORT_URL: z.url().optional().or(z.literal('')),

  NEXT_PUBLIC_ANDROID_APK_URL: z.url().optional().or(z.literal('')),

  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().optional(),
  NEXT_PUBLIC_FIREBASE_VAPID_KEY: z.string().optional(),
})

export function parseEnv(raw: Record<string, string | undefined>) {
  const result = configSchema.safeParse({
    NEXT_PUBLIC_NODE_ENV: raw.NEXT_PUBLIC_NODE_ENV,
    NEXT_PUBLIC_API_ENDPOINT_URL: raw.NEXT_PUBLIC_API_ENDPOINT_URL,
    NEXT_PUBLIC_URL: raw.NEXT_PUBLIC_URL,
    NEXT_PUBLIC_BACKEND_API_URL: raw.NEXT_PUBLIC_BACKEND_API_URL,
    NEXT_PUBLIC_API_TIMEOUT_MS: raw.NEXT_PUBLIC_API_TIMEOUT_MS,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
      raw.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    NEXT_PUBLIC_SUPPORT_URL: raw.NEXT_PUBLIC_SUPPORT_URL,
    NEXT_PUBLIC_ANDROID_APK_URL: raw.NEXT_PUBLIC_ANDROID_APK_URL,
    NEXT_PUBLIC_FIREBASE_API_KEY: raw.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: raw.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      raw.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: raw.NEXT_PUBLIC_FIREBASE_APP_ID,
    NEXT_PUBLIC_FIREBASE_VAPID_KEY: raw.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  })

  if (!result.success) {
    console.error(
      'Invalid environment variables:',
      z.treeifyError(result.error),
    )
    throw new Error('Invalid environment variables')
  }

  return result.data
}

const envConfig = parseEnv({
  NEXT_PUBLIC_NODE_ENV: process.env.NEXT_PUBLIC_NODE_ENV,
  NEXT_PUBLIC_API_ENDPOINT_URL: process.env.NEXT_PUBLIC_API_ENDPOINT_URL,
  NEXT_PUBLIC_URL: process.env.NEXT_PUBLIC_URL,
  NEXT_PUBLIC_BACKEND_API_URL: process.env.NEXT_PUBLIC_BACKEND_API_URL,
  NEXT_PUBLIC_API_TIMEOUT_MS: process.env.NEXT_PUBLIC_API_TIMEOUT_MS,
  NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  NEXT_PUBLIC_SUPPORT_URL: process.env.NEXT_PUBLIC_SUPPORT_URL,
  NEXT_PUBLIC_ANDROID_APK_URL: process.env.NEXT_PUBLIC_ANDROID_APK_URL,
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  NEXT_PUBLIC_FIREBASE_VAPID_KEY: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
})

export const env = envConfig
export default envConfig

export function getApiBaseUrl(): string {
  let baseUrl = envConfig.NEXT_PUBLIC_API_ENDPOINT_URL
  while (baseUrl.endsWith('/')) {
    baseUrl = baseUrl.slice(0, -1)
  }
  return `${baseUrl}/api`
}

export type EnvConfig = z.infer<typeof configSchema>
