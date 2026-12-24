# Request Layer, Error Model, and Realtime Client

> Updated on `fix/request-layer` (2026-11-29). Follows `docs/docs-update-guidelines.md`.

---

## 1. Error Model and `http` Client

```mermaid
flowchart TD
    Caller["Page / Mutation / Query"] --> Http["apiClient.get/post/put/patch/delete (api-client.ts)"]
    Http -->|2xx| Data["Return parsed JSON T"]
    Http -->|401 TOKEN_EXPIRED / TOKEN_MISSING| Refresh["Single-flight POST /v1/auth/refresh"]
    Refresh -->|ok| Http
    Refresh -->|fail| Event["emitSessionExpired()"]
    Http -->|401 SESSION_EXPIRED / REPLACED / TOKEN_REUSED / INVALID_TOKEN| Event
    Event --> Query["QueryProvider: cancelQueries + removeQueries + profile=null"]
    Http -->|non-2xx / timeout / network| Throw["Throw ApiError(status, payload)"]
    Throw --> Caller
```

### 1.1. `ApiError` (`src/lib/api-error.ts`)

- Fields: `status: number`, `errorCode?: string`, `message: string`, `errors?: Record<string, string>`.
- Type guard: `isApiError(error)`.
- `apiClient` always throws `ApiError` on non-2xx responses, timeouts (`408`, `ErrorCodes.SERVICE_TIMEOUT`), and network failures (`0`).

### 1.2. Request Client Rules (`src/lib/api-client.ts`)

- `apiClient` (`src/lib/api-client.ts`) accepts endpoint paths + `RequestOptions` directly (`params`, `pathParams`, `body`, `auth`, `timeoutMs`, `signal`).
- Path parameters: every `:${key}\b` occurrence is replaced with `encodeURIComponent(String(value))`.
- Headers: uses Web standard `Headers`; omits `Content-Type` automatically when `body instanceof FormData`, otherwise defaults to `application/json`.
- Timeouts: `AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT_MS)` (default `15000` ms; `FormData` uploads use at least `60000` ms), composed with caller `signal` via `AbortSignal.any`. Caller-initiated `AbortError` is rethrown untouched so TanStack Query cancellation does not surface as `ApiError(0)`.
- Decoupling: session-terminating `401` codes emit `emitSessionExpired()` (`src/lib/auth-events.ts`) instead of importing `useAuthStore`.

---

## 2. TanStack Query and Key Factories

- `createQueryClient()` (`src/components/providers/query-provider.tsx`):
  - `staleTime`: `30_000` ms.
  - `retry`: skips `4xx` `ApiError` responses; retries other errors once.
  - Subscribes to `onSessionExpired()` to cancel in-flight queries, remove non-profile cached queries, and set `accountKeys.profile()` to `null`.
- A module in `src/features/` keeps its key factory in its `<entity>.query.ts` (`paymentKeys`, `creditPackageKeys`, `creditLogKeys`, `notificationKeys`, `voiceKeys`). The others live in `src/queries/query-keys.ts` (`accountKeys`, `forecastKeys`, `attemptKeys`, `speakingSessionKeys`, `voiceRoomKeys`, `vocabSuggestionKeys`).

---

## 3. Socket.IO Reconnection (`src/components/providers/socket-provider.tsx`)

- Backend socket tickets are single-use (`TTL: 30s`).
- `io(url, { auth: (cb) => ... })` requests a fresh ticket on every connection and automatic reconnection, uses bounded backoff (`reconnectionDelay: 1000`, `reconnectionDelayMax: 15000`, `reconnectionAttempts: 10`), and disconnects immediately if ticket generation fails with `401`.

---

## 4. Environment and URL Search Params

- `src/config/env.ts`: `parseEnv` requires `NEXT_PUBLIC_API_ENDPOINT_URL`, `NEXT_PUBLIC_URL`, and `NEXT_PUBLIC_BACKEND_API_URL`, formats errors with `z.treeifyError`, and exports `env` and `getApiBaseUrl()`.
- `NEXT_PUBLIC_SUPPORT_URL` is optional: the place where a learner can write to support. Without it the page of an expired payment shows no support button.
- `src/hooks/use-validated-search-params.ts`: `useValidatedSearchParams(schema)` reads only known schema keys, never throws during render, preserves unknown/repeated query keys (`utm_*`, `gclid`), and writes URLs only on user actions (`setParams` / `buildHref`).

---

## 5. Notifications (`src/features/notification/`)

- `NotificationSync` is mounted once in the locale layout. The socket event `notification:new` and a reconnect only invalidate `notificationKeys.all`; nothing polls.
- Push needs the five `NEXT_PUBLIC_FIREBASE_*` build variables (`.env.example`). Without them it is off. A learner can also turn it off for one browser in the account; the choice is kept in that browser (`isPushOff` in `use-app-preference-store.ts`) and its device is removed from the backend.
- `src/app/firebase-messaging-sw.js/route.ts` serves the service worker. Its `notificationclick` listener must stay ahead of `firebase.messaging()`, and it reads the SDK's internal `FCM_MSG` key: re-check a push click after upgrading `firebase`.
- The device is registered on each sign-in once permission is `granted`; the permission prompt appears only from "Turn on notifications".

---

## 6. Backend Contract Alignment Summary

- `ErrorCodes.INSUFFICIENT_BALANCE` (`BUS_003`) added to `src/constants/error-codes.ts` and used at all 4 insufficient-balance call sites.
- Dead `apiConfig.auth.resendOtp` removed (`POST /api/v1/auth/resend-otp` does not exist on BE).
- `ApiConfig` cleaned up (`permissionCode` and `isRequiredTenantId` removed; `Payload` typed without `any`).
- **Pending slice-level DTO/schema alignments** (scheduled in Branch 8 `feat/billing` and subsequent slices):
  - `billing`: `CreditPackage.id` (replaces `_id`, drops `label`/`badge`/`isHighlighted`), `PaymentResponse.expiresAt` (replaces `expiredAt`), `PAYMENT_STATUS` drops `failed`, `credit-log` reads `data` + `meta`.
  - Other domains (`account`, `content`, `practice`, `voice-room`): DTOs and Zod schemas are audited per slice when migrated to `src/features/<module>/`.
