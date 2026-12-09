# Auth: Design (Frontend)

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md).
> Status: **Step 2: Design (draft, waiting for the owner's approval)**.

---

## 1. Changes

| File                                                                                          | Change                                                                                                                                                          | AC       |
| :-------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------- |
| `src/constants/constants.ts` & `src/validations/auth.schema.ts`                               | Add `fullName` (`.trim().min(1).max(56)` using `ACCOUNT_LIMITS`) to `registerSchema`; cap password schemas at 72 UTF-8 bytes matching BE; add `resendOtpSchema` | AC1      |
| `src/app/[locale]/(auth)/register/page.tsx`                                                   | Add `fullName` form field and persist initial `cooldownSeconds` to `sessionStorage` before navigating to `/verify-otp`                                          | AC1, AC2 |
| `src/api-requests/auth.api-request.ts`, `src/queries/auth.query.ts`, `src/types/auth.type.ts` | Add `resendOtp` API/mutation and `cooldownSeconds` response type                                                                                                | AC2      |
| `src/app/[locale]/(auth)/verify-otp/page.tsx` & `forgot-password/page.tsx`                    | Add resend OTP button with `sessionStorage`-persisted countdown (`endTime = Date.now() + cooldownSeconds * 1000`) and handle `429` `cooldownSeconds`            | AC2, AC3 |
| `src/app/[locale]/(auth)/login/page.tsx`                                                      | Surface clear lockout / `429` messages (with remaining wait time when returned)                                                                                 | AC3      |
| `src/components/providers/socket-provider.tsx`                                                | Listen for `auth:session-revoked`, disconnect socket without reconnecting, clear auth state, notify user, and redirect to `/login`                              | AC4      |
