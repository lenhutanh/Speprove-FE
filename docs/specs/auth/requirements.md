# Auth: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `refactor/auth`, based on `refactor/account`. Backend counterpart: `speprove-be` (`refactor/auth`).
> Status: **Step 1: Requirements (draft, waiting for the owner's approval)**. Design is written only after this step is approved.

---

## 1. Goal

Align `speprove-fe` auth flows with `speprove-be` (`refactor/auth`): add required `fullName` to `/register`, support OTP resend with server-driven `cooldownSeconds` persisted across page refreshes (`sessionStorage`), handle login lockout / rate-limit errors cleanly, and handle `auth:session-revoked` socket events by disconnecting and logging out immediately.

## 2. Context

### 2.1. Current State

2.1.1. `registerSchema` (`src/validations/auth.schema.ts`) and `/register` (`src/app/[locale]/(auth)/register/page.tsx`) do not include `fullName`, while `speprove-be` `POST /api/v1/auth/register` now requires `fullName` (`1..56` chars, trimmed).
2.1.2. `/verify-otp` has no resend OTP action or server-synced cooldown countdown.
2.1.3. Socket.io client does not listen for `auth:session-revoked` to stop reconnecting and log out the user when a session is revoked.

### 2.2. Decisions

2.2.1. **Register `fullName`.** Add `fullName` to `registerSchema` using `ACCOUNT_LIMITS` (`.trim().min(1).max(56)`) and render the `fullName` input in `/register`.
2.2.2. **Password length parity.** Align `passwordSchema` on FE with BE's 72-byte bcrypt limit.
2.2.3. **Server-driven `cooldownSeconds` + `sessionStorage`.** Store `endTime = Date.now() + cooldownSeconds * 1000` in `sessionStorage` keyed by flow + email so countdowns survive F5 page refreshes without relying on server clock vs client clock. Handle `429` responses by reading `cooldownSeconds` / `Retry-After` to resume countdown.
2.2.4. **Socket `auth:session-revoked`.** On receiving `auth:session-revoked`, disconnect socket (prevent reconnect), clear local auth state, show notification, and redirect to `/login`.

## 3. Acceptance Criteria

- **AC1.** `/register` requires `fullName` (`1..56` chars, trimmed) and submits `{ email, fullName, password, confirmPassword }` matching BE.
- **AC2.** `/verify-otp` supports resending OTP via `POST /api/v1/auth/resend-otp`, displaying countdown from `cooldownSeconds` persisted across F5 via `sessionStorage`.
- **AC3.** Login/OTP lockout and `429` rate-limit errors surface clear user-facing messages (with remaining seconds when provided).
- **AC4.** Active socket connections disconnect and redirect to `/login` on `auth:session-revoked` without infinite reconnect loops.
- **AC5.** `type-check`, `eslint`, `vitest run`, and `next build` pass.

## 4. Out of Scope

- Native mobile Google Sign-In UI (handled by mobile client).
- Social provider unlinking UI.
- Cloudflare Turnstile widget.
