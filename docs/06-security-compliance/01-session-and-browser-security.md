# Session & Browser Security

## 1. Cookie-Derived Session (`useAuth`)

- **No persisted client auth store:** `useAuthStore` (`localStorage` key `auth-storage`) has been removed.
- **Single source of truth:** `useAuth()` ([use-auth.ts](../../src/hooks/use-auth.ts)) reads `useProfileQuery(true)` (`accountKeys.profile()` with `retry: false`), deriving `isAuthenticated` directly from the HTTP-only session cookie validated by `GET /api/v1/account/me`.
- **Smooth loading UI:** no full-page spinner blocks the viewport for auth checks; `HeaderActions` renders a compact `<Skeleton />` while `isLoading` is `true`.
- **Cache cleanup:** Explicit logout (`useLogoutMutation` `onSettled`) cancels queries, removes non-profile queries, and sets `accountKeys.profile()` to `null`; automatic session expiry (`onSessionExpired` in `QueryProvider`) runs the same cleanup without touching unauthenticated state.
- **Session ends on a private page:** `SessionGate` ([session-gate.tsx](../../src/components/layout/session-gate.tsx)) replaces the page with a request to sign in again and a link that returns to the same address. The list of private paths is shared with the route guard ([private-path.ts](../../src/routes/private-path.ts)).

## 2. Open-Redirect Prevention & OAuth `returnUrl`

- `getSafeReturnPath(raw, fallback)` ([safe-redirect.util.ts](../../src/utils/safe-redirect.util.ts)) only allows relative paths starting with a single `/` and rejects:
  - External origins (`https://...`, `http://...`)
  - Protocol-relative paths (`//...`)
  - Backslashes (`\`) and ASCII control characters
  - Non-HTTP schemes (`javascript:...`)
  - Auth routes (`AUTH_PATHS` and `/onboarding`, with or without locale prefix) to prevent redirect loops.
- **Google OAuth `returnUrl` preservation:** Before redirecting the browser to `/api/v1/auth/google`, `signInWithGoogle` (`src/utils/google-sign-in.util.ts`) stores the validated `returnUrl` via `storePendingReturnUrl(returnUrl)` in `sessionStorage`, and `auth/callback/page.tsx` consumes and clears it once via `consumePendingReturnUrl()`.
- Applied across `login/page.tsx`, `auth/callback/page.tsx`, and `payment-view.tsx` of `src/features/billing/`.
- **Sensitive changes:** an account without a password that signed in more than 15 minutes ago gets `AUTH_014` when it changes its email or sets a password. The account page then offers a new sign-in with Google and returns to the account (`sign-in-again.tsx`).

## 3. Route Guards (`src/proxy.ts` — D5)

| Route Group                                                                          | Access           | Behavior                                                                                         |
| :----------------------------------------------------------------------------------- | :--------------- | :----------------------------------------------------------------------------------------------- |
| `/forecast/**`, `/mock-test` (landing), `/voice-rooms` (list)                        | Guest-accessible | Allowed without `accessToken` cookie; protected actions prompt login                             |
| `/account/**`, `/payment/**`, `/mock-test/[speakingSessionId]/**`, `/voice-rooms/**` | Protected        | Redirects unauthenticated users to `/login?returnUrl=...`                                        |
| `/`, `/login`, `/register`, `/forgot-password`, `/verify-otp`, `/reset-password`     | Guests only      | Redirects a request with an `accessToken` cookie to a safe `returnUrl`, else to `/learning-path` |

### 3.1. One Workspace per Person

An account whose group has at least one permission is staff and works in `/admin/**` only; every other account works in the rest of the app. The rule is in [workspace.ts](../../src/routes/workspace.ts).

- `WorkspaceGate` ([workspace-gate.tsx](../../src/components/layout/workspace-gate.tsx)) sends staff on a learner page to `/admin`, and a learner on an admin page to `/learning-path`. The cookie does not tell who the person is, so this waits for the profile.
- The gate also closes the guest pages (`GUEST_PATHS`) to a signed-in person who comes to them with the Back button: the browser then shows its own copy and `src/proxy.ts` is not asked. Someone who signs in on such a page is sent on by the page itself, which replaces its entry in the history.
- `getLandingPath` follows a `returnUrl` after sign-in only when the page is in the workspace of that person.
- To see the app as a learner, staff sign in with a separate learner account.

## 4. Browser Security Headers & CSP (`next.config.ts`)

- `poweredByHeader: false` disables `X-Powered-By: Next.js`.
- Applied to `/(.*)`:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy: camera=(), geolocation=(), microphone=(self)`
  - `Content-Security-Policy-Report-Only`: static policy in `next.config.ts` (chosen over per-request nonce in `proxy.ts` so public routes keep SSG `●`). Restricts `default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, omits `'unsafe-eval'` and `ws:` in production, and derives exact API/backend origins for `connect-src` alongside `https:` and `wss:` for LiveKit/R2 media.

## 5. Voice-Room LiveKit Token Storage

- LiveKit join tokens and server URLs live only in the query cache of the open room (`useRoomEntryQuery` in `src/features/voice-room/voice-room.query.ts`, `gcTime: 0`), never in `localStorage` or `sessionStorage`. They are gone as soon as the page of the room closes, and a reload asks the API for a fresh token.
- The invite code of a private room is in its link (`/voice-rooms/[roomId]?invite=...`). The API sends the code only to the host, so only the host sees the button that shares it.

## 6. Upload Validation (Backend-Enforced)

- Client-side Zod validation (`uploadAudioSchema`) is UX-only.
- Authoritative upload validation is enforced on the backend (`speprove-be`) via `file-upload.validator.ts` and `upload-policy.ts` (magic-byte signature verification, MIME type allowlist, extension check, and per-purpose file size limits).

## 7. Deployment Architecture (D9 — Nginx Reverse Proxy)

- Production and staging place **Nginx** in front of FE and BE on the same origin (`/api/*` and `/socket.io/*` -> BE; `/*` -> FE), enabling `SameSite=Lax` cookies without routing large audio uploads through Next.js `rewrites`.
- Google OAuth callback verification with `SameSite=Lax` (Owner Task 30) remains a staging check before launch.
