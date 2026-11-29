# Request Layer, Error Model, and Realtime Client

> Updated on `fix/request-layer` (2026-11-29). Follows `docs/docs-update-guidelines.md`.

---

## 1. Error Model and `http` Client

```mermaid
flowchart TD
    Caller["Page / Mutation / Query"] --> Http["http.get/post/put/patch/delete (http.util.ts)"]
    Http -->|2xx| Data["Return parsed JSON T"]
    Http -->|401 TOKEN_EXPIRED / TOKEN_MISSING| Refresh["Single-flight POST /v1/auth/refresh"]
    Refresh -->|ok| Http
    Refresh -->|fail| Event["emitSessionExpired()"]
    Http -->|401 SESSION_EXPIRED / REPLACED / TOKEN_REUSED / INVALID_TOKEN| Event
    Event --> Query["QueryProvider: logout() + queryClient.clear()"]
    Http -->|non-2xx / timeout / network| Throw["Throw ApiError(status, payload)"]
    Throw --> Caller
```

### 1.1. `ApiError` (`src/lib/api-error.ts`)

- Fields: `status: number`, `errorCode?: string`, `message: string`, `errors?: Record<string, string>`.
- Type guard: `isApiError(error)`.
- `http.util.ts` always throws `ApiError` on non-2xx responses, timeouts (`408`, `ErrorCodes.SERVICE_TIMEOUT`), and network failures (`0`).

### 1.2. Request Client Rules (`src/utils/http.util.ts`)

- Path parameters: every `:${key}` occurrence is replaced with `encodeURIComponent(String(value))`.
- Headers: `Content-Type: application/json` (omitted for `FormData` uploads), `apiConfig.headers`, and `options.headers` are merged instead of overwritten.
- Timeouts: `AbortSignal.timeout(envConfig.NEXT_PUBLIC_API_TIMEOUT_MS)` (default `15000` ms; `FormData` uploads use at least `60000` ms), composed with caller `signal` via `AbortSignal.any`.
- Decoupling: session-terminating `401` codes emit `emitSessionExpired()` (`src/lib/auth-events.ts`) instead of importing `useAuthStore`.

---

## 2. TanStack Query and Key Factories

- `createQueryClient()` (`src/components/providers/query-provider.tsx`):
  - `staleTime`: `30_000` ms.
  - `retry`: skips `4xx` `ApiError` responses; retries other errors once.
  - Subscribes to `onSessionExpired()` to clear Zustand auth state and `queryClient.clear()`.
- Domain key factories live in `src/queries/query-keys.ts` (`accountKeys`, `paymentKeys`, `creditPackageKeys`, `creditLogKeys`, `forecastKeys`, `attemptKeys`, `speakingSessionKeys`, `voiceRoomKeys`, `voiceKeys`, `vocabSuggestionKeys`).

---

## 3. Socket.IO Reconnection (`src/components/providers/socket-provider.tsx`)

- Backend socket tickets are single-use (`TTL: 30s`).
- `io(url, { auth: (cb) => ... })` requests a fresh ticket on every connection and automatic reconnection.

---

## 4. Environment and URL Search Params

- `src/envConfig.ts`: `parseEnv` requires `NEXT_PUBLIC_API_ENDPOINT_URL`, `NEXT_PUBLIC_URL`, and `NEXT_PUBLIC_BACKEND_API_URL`, formats errors with `z.treeifyError`, and exports `getApiBaseUrl()`.
- `src/hooks/use-validated-search-params.ts`: `useValidatedSearchParams(schema)` reads only known schema keys, never throws during render, preserves unknown/repeated query keys (`utm_*`, `gclid`), and writes URLs only on user actions (`setParams` / `buildHref`).

---

## 5. Backend Contract Alignment Summary

- `ErrorCodes.INSUFFICIENT_BALANCE` (`BUS_003`) added to `src/constants/error-codes.ts` and used at all 4 insufficient-balance call sites.
- Dead `apiConfig.auth.resendOtp` removed (`POST /api/v1/auth/resend-otp` does not exist on BE).
- `ApiConfig` cleaned up (`permissionCode` and `isRequiredTenantId` removed; `Payload` typed without `any`).
- **Pending slice-level DTO/schema alignments** (scheduled in Branch 8 `feat/billing` and subsequent slices):
  - `billing`: `CreditPackage.id` (replaces `_id`, drops `label`/`badge`/`isHighlighted`), `PaymentResponse.expiresAt` (replaces `expiredAt`), `PAYMENT_STATUS` drops `failed`, `credit-log` reads `data` + `meta`.
  - Other domains (`account`, `content`, `practice`, `voice-room`): DTOs and Zod schemas are audited per slice when migrated to `src/features/<module>/`.
