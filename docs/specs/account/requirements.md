# Account: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `refactor/account`, based on `refactor/billing`. Backend counterpart: `speprove-be` (`refactor/account`).
> Status: **Step 1: Requirements (draft, waiting for the owner's approval)**.

---

## 1. Goal

Align the `account` contract on `speprove-fe` with the refactored backend (`speprove-be` `refactor/account`): remove `username` and `kind` from account/group types and UI fallbacks, adopt uppercase string `AccountStatusType` (`'ACTIVE' | 'LOCKED'`), align `updateProfileSchema` bounds with backend validation, and keep existing profile/header/voice-room UI working cleanly.

## 2. Context

### 2.1. Current State

2.1.1. `UserResType` (`src/types/account.type.ts`) still declares `username`, `kind`, `phone`, `updatedAt`, and numeric `status: number`, which no longer match `AccountResponseDto` from `speprove-be`.
2.1.2. `GroupResType` (`src/types/group.type.ts`) still declares `_id` and `kind` instead of `id` and no `kind`.
2.1.3. `updateProfileSchema` (`src/validations/account.schema.ts`) allows `fullName` up to `256` characters without `.trim()`, whereas the backend enforces `trim` and `1..56` characters.
2.1.4. `account-dropdown.tsx`, `mobile-menu.tsx`, and `voice-rooms/[id]/page.tsx` still reference `user.username` as a fallback (`user.fullName || user.username`).

### 2.2. Decisions

2.2.1. **Scope limited to `account` contract & display.** Auth screens (e.g., adding `fullName` to `/register`) and new admin management screens are out of scope for this ticket and will be handled in `refactor/auth` / admin tickets.
2.2.2. **Match backend `AccountResponseDto` & `GroupResponseDto` shapes.** `UserResType` drops `username`, `kind`, `phone`, `updatedAt`, makes `fullName: string` required, and uses `ACCOUNT_STATUS` (`'ACTIVE' | 'LOCKED'`). `GroupResType` uses `id` instead of `_id` and drops `kind`.
2.2.3. **Validation parity.** `updateProfileSchema.fullName` enforces `.trim().min(1).max(56)` using explicit `ACCOUNT_LIMITS` constants matching backend `ACCOUNT_LIMITS`.
2.2.4. **Note on `[username]` template placeholder.** In `voice-rooms/[id]/_components/room-settings/advanced-settings-tab.tsx`, `[username]` is a room welcome-message template token replaced on the backend with `participantName`; it is not an `Account.username` field and stays unchanged.

## 3. Acceptance Criteria

- **AC1.** `UserResType` and `GroupResType` match backend DTOs (`id`, no `username`, no `kind`, `fullName: string`, `status: 'ACTIVE' | 'LOCKED'`).
- **AC2.** `updateProfileSchema` validates `fullName` with `.trim().min(1).max(56)`.
- **AC3.** `account-dropdown.tsx`, `mobile-menu.tsx`, and `voice-rooms/[id]/page.tsx` display `fullName` without referencing `user.username`.
- **AC4.** Typecheck (`tsc --noEmit`), lint, build, and existing Vitest unit/component tests pass.

## 4. Out of Scope

- Auth registration form (`register/page.tsx`) and auth flow changes (deferred to `refactor/auth`).
- New Admin UI screens for Account, Group, Permission, and PermissionGroup management.
