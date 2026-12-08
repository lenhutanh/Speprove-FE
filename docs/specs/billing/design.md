# FE Billing: Design

> Repository: `speprove-fe`. Backend contract: `speprove-be` (`refactor/billing`).
> Requirements: [requirements.md](./requirements.md). Branch: `refactor/billing`.
> Status: **Step 2: Design (ready for owner approval)**.

---

## 1. Structure

1.1. Billing is the first slice and the model of the layout in the [foundation design](../foundation/design.md) section 2.

| Today                                                                                                    | After                                                                                 |
| :------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `api-requests/payment.api-request.ts`, `credit-package.api-request.ts`, `credit-log.api-request.ts`      | `features/billing/payment.api.ts`, `credit-package.api.ts`, `credit-log.api.ts`       |
| `queries/payment.query.ts`, `credit-package.query.ts`, `credit-log.query.ts`                             | `features/billing/payment.query.ts`, `credit-package.query.ts`, `credit-log.query.ts` |
| `types/payment.type.ts`, `credit-package.type.ts`, `credit-log.type.ts`; `validations/payment.schema.ts` | `features/billing/*.type.ts`, `payment.schema.ts`                                     |
| `app/[locale]/payment/_components/*`, `account/_components/credit-log-tab.tsx`                           | `features/billing/components/*`                                                       |
| `PAYMENT_STATUS` in `constants/constants.ts`                                                             | `features/billing/payment.constants.ts`                                               |

---

## 2. Changes

2.1. **Structure** as in 1.1. 2.2. **Types and constants.** `CreditPackage { id, amount, points, isActive }`; `PaymentResponse.expiresAt: string` (JSON has no `Date`); `PAYMENT_STATUS` loses `failed` and keeps `pending`, `success`, `canceled`, `expired`; the unused interface `PaymentStatus` is deleted; `SOCKET_EVENTS.PAYMENT_UPDATED = 'payment:updated'`; `ErrorCodes.INSUFFICIENT_BALANCE`. 2.3. **Credit history.** The list is read from `data` and the pagination from `meta` (the shared `ApiResponse<T[]>`); `sortOrder` is sent. 2.4. **Payment modal.** `usePaymentStatus(paymentId, open)` replaces the 2-second polling: the query has no `refetchInterval`; it reads when the modal opens and when the socket connects again; a listener on `payment:updated` writes the new status to the query cache when the event carries the same `paymentId`; the query also refetches when the window gets the focus. The countdown reads `expiresAt` directly (or optional `serverTime` from the backend JSON payload, without depending on CORS `Access-Control-Expose-Headers: Date`). On `success` the keys `profile` and `credit-log` are invalidated through the key factories. 2.5. **Insufficient balance** uses the constant. 2.6. **Tests.** MSW handlers for create, read, list; a component test of the modal with a fake socket that emits the event, a late event, a reconnect and an expired payment; a test of the hook; the end-to-end payment against the sandbox is the owner check.

---

## 3. Release

3.1. This work and the backend branch `refactor/billing` are tested together (check FE-M5 and the backend checks M3 to M5), then pushed on the same day, the frontend first.
