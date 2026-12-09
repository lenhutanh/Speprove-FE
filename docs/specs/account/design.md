# Account: Design (Frontend)

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md).
> Status: **Step 2: Design (draft, waiting for the owner's approval)**.

---

## 1. Changes

| File                                                         | Change                                                                                                                                                                                                               | AC       |
| :----------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------- |
| `src/constants/account.constant.ts` (or in `src/constants/`) | Define `ACCOUNT_STATUS = { ACTIVE: 'ACTIVE', LOCKED: 'LOCKED' } as const` and `ACCOUNT_LIMITS = { FULL_NAME_MIN: 1, FULL_NAME_MAX: 56 } as const`                                                                    | AC1, AC2 |
| `src/types/account.type.ts`                                  | Update `UserResType` to match backend `AccountResponseDto` (`id`, `email`, `fullName`, `avatarUrl`, `isSuperAdmin`, `group`, `status: AccountStatusType`, `createdAt`, `selectedVoiceId?`, `balance`, `hasPassword`) | AC1      |
| `src/types/group.type.ts`                                    | Update `GroupResType` (`id`, `name`, `description`, `permissions`) — drop `_id` and `kind`                                                                                                                           | AC1      |
| `src/validations/account.schema.ts`                          | Align `updateProfileSchema.fullName` with `ACCOUNT_LIMITS` (`.trim().min(1).max(56)`)                                                                                                                                | AC2      |
| `src/components/layout/header/account-dropdown.tsx`          | Replace `user?.fullName                                                                                                                                                                                              |          | user?.username`with`user?.fullName` | AC3 |
| `src/components/layout/header/mobile-menu.tsx`               | Replace `user?.fullName                                                                                                                                                                                              |          | user?.username`with`user?.fullName` | AC3 |
| `src/app/[locale]/voice-rooms/[id]/page.tsx`                 | Replace `user.fullName                                                                                                                                                                                               |          | user.username                       |     | 'User'`with`user.fullName |     | 'User'` | AC3 |
