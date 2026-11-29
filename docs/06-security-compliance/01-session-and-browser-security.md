# Session & Browser Security

## 1. Cookie-Derived Session (`useAuth`)

- **No persisted client auth store:** `useAuthStore` (`localStorage` key `auth-storage`) has been removed.
- **Single source of truth:** `useAuth()` ([use-auth.ts](../../src/hooks/use-auth.ts)) reads `useProfileQuery(true)` (`accountKeys.profile()` with `retry: false`), deriving `isAuthenticated` directly from the HTTP-only session cookie validated by `GET /api/v1/account/me`.
- **Smooth loading UI:** `AppProvider` no longer blocks the entire viewport with a full-page spinner for auth checks; `HeaderActions` renders a compact `<Skeleton />` while `isLoading` is `true`.
- **Cache cleanup:** Both explicit logout (`useLogoutMutation` `onSettled`) and automatic session expiry (`onSessionExpired` in `QueryProvider`) remove `accountKeys.profile()` and call `queryClient.clear()`.

## 2. Open-Redirect Prevention & OAuth `returnUrl`

- `getSafeReturnPath(raw, fallback)` ([safe-redirect.util.ts](../../src/utils/safe-redirect.util.ts)) only allows relative paths starting with a single `/` and rejects:
  - External origins (`https://...`, `http://...`)
  - Protocol-relative paths (`//...`)
  - Backslashes (`\`) and ASCII control characters
  - Non-HTTP schemes (`javascript:...`)
  - Auth routes (`/login`, `/register`, `/verify-otp`, `/reset-password`, `/auth/callback`, with or without locale prefix) to prevent redirect loops.
- **Google OAuth `returnUrl` preservation:** Before redirecting the browser to `/api/v1/auth/google`, `login/page.tsx` stores the validated `returnUrl` via `storePendingReturnUrl(returnUrl)` in `sessionStorage`, and `auth/callback/page.tsx` consumes and clears it once via `consumePendingReturnUrl()`.
- Applied across `login/page.tsx`, `auth/callback/page.tsx`, `payment/page.tsx`, and `payment/_components/success-dialog.tsx`.

## 3. Route Guards (`src/proxy.ts` — D5)

| Route Group                                                                            | Access               | Behavior                                                             |
| :------------------------------------------------------------------------------------- | :------------------- | :------------------------------------------------------------------- |
| `/`, `/forecast/**`, `/mock-test` (landing), `/voice-rooms` (list), auth routes        | Guest-accessible     | Allowed without `accessToken` cookie; protected actions prompt login |
| `/account/**`, `/payment/**`, `/mock-test/[speakingSessionId]/**`, `/voice-rooms/[id]` | Protected            | Redirects unauthenticated users to `/login?returnUrl=...`            |
| `/login`, `/register`, `/verify-otp`, `/reset-password`                                | Auth-only for guests | Redirects authenticated users (with `accessToken` cookie) to `/`     |

## 4. Browser Security Headers & CSP (`next.config.ts`)

- `poweredByHeader: false` disables `X-Powered-By: Next.js`.
- Applied to `/(.*)`:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), geolocation=(), microphone=(self)`
  - `Content-Security-Policy-Report-Only`: restricts `default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, while allowing `https:`, `wss:`, `ws:`, `blob:`, `data:` for LiveKit, Socket.IO, R2 media, and Google OAuth.

## 5. Voice-Room LiveKit Token Storage

- LiveKit join tokens and server URLs are stored strictly in-memory via `src/lib/voice-room-token.ts` (`Map<string, VoiceRoomTokenInfo>`), replacing `sessionStorage` in `voice-rooms/page.tsx` and `voice-rooms/[id]/page.tsx`.
- Tokens are cleared on room close, leave, kick, or closed-room detection. On full page reload, `/voice-rooms/[id]` re-fetches a fresh join token via the API.

## 6. Upload Validation (Backend-Enforced)

- Client-side Zod validation (`uploadAudioSchema`) is UX-only.
- Authoritative upload validation is enforced on the backend (`speprove-be`) via `file-upload.validator.ts` and `upload-policy.ts` (magic-byte signature verification, MIME type allowlist, extension check, and per-purpose file size limits).

## 7. Staging Verification Notes (D9 — Owner Tasks 30–31)

- Before enabling `SameSite=Lax` + `/api` proxy rewrites in production (D9), staging verification must confirm:
  1. Next.js `rewrites` body size limit accommodates the largest audio upload payload.
  2. Google OAuth callback preserves the `SameSite=Lax` cookie across top-level navigation redirects.
