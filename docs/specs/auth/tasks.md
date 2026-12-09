# Auth: Tasks (Frontend)

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md).
> Status: **Step 2: Design (draft, waiting for the owner's approval)**.

---

| Done | #   | Task                                                                                                                                                                                         | AC       |
| :--- | :-- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------- |
| [x]  | 1   | Write `requirements.md`, `design.md`, and `tasks.md` under `docs/specs/auth/`                                                                                                                |          |
| [x]  | 2   | Update `auth.schema.ts` (`registerSchema.fullName`, 72-byte password check, `resendOtpSchema`) and `register/page.tsx`                                                                       | AC1      |
| [x]  | 3   | Add `resendOtp` API/mutation and `sessionStorage`-backed `cooldownSeconds` countdown in `verify-otp/page.tsx` & `forgot-password/page.tsx`; surface lockout/`429` errors in `login/page.tsx` | AC2, AC3 |
| [x]  | 4   | Handle `auth:session-revoked` in `socket-provider.tsx` (disconnect, stop reconnect, clear auth, redirect `/login`) and update `socket-provider.test.tsx`                                     | AC4      |
| [x]  | 5   | Run `type-check`, `eslint`, `vitest run`, and `next build` to verify                                                                                                                         | AC5      |
