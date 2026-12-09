# Account: Tasks (Frontend)

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md).

---

| Done | #   | Task                                                                                                              | AC       |
| :--- | :-- | :---------------------------------------------------------------------------------------------------------------- | :------- |
| [x]  | 1   | Write `requirements.md`, `design.md`, and `tasks.md` under `docs/specs/account/`                                  |          |
| [x]  | 2   | Add `ACCOUNT_STATUS` & `ACCOUNT_LIMITS` constants and update `UserResType`, `GroupResType`, `updateProfileSchema` | AC1, AC2 |
| [x]  | 3   | Remove `user.username` fallbacks in `account-dropdown.tsx`, `mobile-menu.tsx`, and `voice-rooms/[id]/page.tsx`    | AC3      |
| [x]  | 4   | Run `tsc --noEmit`, `eslint`, `vitest`, and `next build` to verify                                                | AC4      |
