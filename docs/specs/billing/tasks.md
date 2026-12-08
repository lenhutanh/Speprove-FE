# FE Billing: Tasks

> Repository: `speprove-fe`. Backend contract: `speprove-be` (`refactor/billing`).
> Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md). Branch: `refactor/billing` (from `refactor/shared-ui`). Task numbers continue those of the foundation spec.
> Status: **Implemented (awaiting owner manual checks FE-M5, FE-M8, and E2E Task 63).**

---

## 1. Tasks

| Done | #   | Task                                                                                                                                                                                                                     | Finding, AC | Evidence |
| :--- | :-- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------- | :------- |
| [x]  | 55  | MSW handlers and tests of the current behavior of the payment page, the package card, the modal and the credit history                                                                                                   | AC10        | test     |
| [x]  | 56  | Move the billing files to `features/billing/` (design 1.1), delete the old files in the same commit                                                                                                                      | D1, F16     | code     |
| [x]  | 57  | Types and constants: `CreditPackage` with `id`, no `label`, `badge`, `isHighlighted`; `PaymentResponse.expiresAt`; `PAYMENT_STATUS` without `failed`; delete the unused `PaymentStatus`; `SOCKET_EVENTS.PAYMENT_UPDATED` | AC12        | test     |
| [x]  | 58  | Credit history reads `data` and `meta`, sends `sortOrder`                                                                                                                                                                | AC12        | test     |
| [x]  | 59  | `usePaymentStatus`: no polling; read on open and on socket reconnect; update from `payment:updated`; refetch on focus; countdown from `expiresAt`                                                                        | AC12, AC13  | test     |
| [x]  | 60  | Verify countdown uses `expiresAt` cleanly (or optional `serverTime` in BE JSON payload) without relying on CORS `Date` header                                                                                            | design 2.4  | code     |
| [x]  | 61  | On `success`: invalidate `profile` and `credit-log` through the key factories; the success dialog uses the safe path                                                                                                     | AC12        | test     |
| [x]  | 62  | Component tests of the modal: event, late event, reconnect, expiry, error; `vitest-axe` on the page and the modal                                                                                                        | AC10        | test     |
| [ ]  | 63  | End-to-end test of the payment in `speprove-testing` against the sandbox                                                                                                                                                 | AC12        | test     |
| [x]  | 64  | Documents: billing screens/events (`docs/specs/billing/` + `08-development-guides/01-coding-standards.md` with constant-first type rules)                                                                                | AC11        | code     |

---

## 2. Checks of the Owner

| #     | Check                                                                                                                                                   | What to send back                                                                  |
| :---- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------- |
| FE-M5 | Create a payment, pay on the sandbox, watch the modal close by itself, check the points and the history; repeat with the network off during the payment | the log lines of the backend and what the screen showed (backend billing M3 to M5) |
| FE-M8 | Run Lighthouse and axe on the payment page                                                                                                              | the scores                                                                         |

---

## 3. Release

3.1. The backend branch `refactor/billing` is not pushed before tasks 55 to 63 and check FE-M5 are done.
