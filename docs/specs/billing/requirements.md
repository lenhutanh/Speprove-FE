# FE Billing: Requirements

> Repository: `speprove-fe`. Branch: `refactor/billing` (from `refactor/shared-ui`).
> Backend contract: `speprove-be` (`refactor/billing` and `refactor/core-persistence`).
> Status: **Step 1: Requirements (ready for owner approval)**.

---

## 1. Goal

Migrate the billing slice (`payment`, `credit-package`, `credit-log`, `insufficient-balance-dialog`) into `src/features/billing/`, align DTOs and responses with the refactored backend, and replace the 2-second payment polling loop with real-time `payment:updated` socket updates.

## 2. Current Defects Addressed

- **Scattered files:** Billing code is spread across `api-requests/`, `queries/`, `types/`, `validations/`, `constants/`, `components/shared/`, and `app/[locale]/payment/_components/` instead of `src/features/billing/`.
- **Broken `CreditPackage` ID:** `CreditPackage` expects `_id`, `label`, `badge`, and `isHighlighted`. The backend now returns `{ id, amount, points, isActive }`, causing `POST /payment` to fail with `422`.
- **Broken `CreditLog` pagination envelope:** `credit-log-tab.tsx` reads `response.data.data` and `response.data.pagination`; the backend now returns `{ data, meta }` and expects `sortOrder`.
- **Polling & stale countdown:** `QRModal` polls `GET /payment/:id` every 2 seconds and freezes `initialSeconds` in `useState`, instead of listening to `payment:updated` and counting down from `expiresAt`.
- **Outdated status/type contracts:** `PaymentResponse` uses `expiredAt: Date` instead of `expiresAt: string`; `PAYMENT_STATUS` still includes `failed`; unused `PaymentStatus` interface remains.

## 3. Acceptance Criteria

- **AC1 (Feature Slice Layout):** All billing APIs, queries, types, schemas, constants, and components live in `src/features/billing/`; old files in `api-requests/`, `queries/`, `types/`, `validations/`, and `components/shared/insufficient-balance-dialog.tsx` are removed.
- **AC2 (Contract Alignment):** `CreditPackage` uses `id`; `credit-log` reads `data` + `meta` and sends `sortOrder`; `PaymentResponse` uses `expiresAt: string`; `PAYMENT_STATUS` keeps `pending`, `success`, `canceled`, `expired` (no `failed`) as `as const` and derives its type from the constant; `SOCKET_EVENTS.PAYMENT_UPDATED = 'payment:updated'` and `ErrorCodes.INSUFFICIENT_BALANCE` are used.
- **AC3 (Real-Time Payment Modal):** `usePaymentStatus(paymentId, open)` removes `refetchInterval`, fetches on open / socket reconnect / window focus, updates query cache immediately on `payment:updated`, and counts down from `expiresAt`. On `success`, `profile` and `credit-log` queries are invalidated via key factories and `SuccessDialog` redirects via `getSafeReturnPath`.
- **AC4 (Verification & Docs):** Automated tests (MSW + RTL + fake socket + `vitest-axe`) cover the package card, credit history, `usePaymentStatus`, and payment modal. `pnpm type-check`, `pnpm lint`, `pnpm build`, and `pnpm test:run` pass. Coding conventions (including constant-first type derivation) and billing docs are updated.
