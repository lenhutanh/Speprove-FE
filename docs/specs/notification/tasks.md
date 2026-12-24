# Notification: Tasks (Frontend)

> Status: **Implemented**; the open items of task 11 are manual checks.
> Paths are relative to each repository. `F` = `src/features/notification`.

---

## 1. Backend (`speprove-be`, branch `refactor/notification`)

- [x] 1. [BE] Vietnamese text of the payment notification (AC13): `src/modules/notification/templates/notification-template.builder.ts`, `tests/api/notification.test.ts`. Check: `pnpm test`, `pnpm build`, `pnpm lint`.

## 2. Frontend (`speprove-fe`, new branch `feat/notification` from `main`)

- [x] 2. [FE] Data chain (AC17): `F/notification.type.ts`, `F/notification.constants.ts`, `F/notification.api.ts`, `F/notification.query.ts`, `src/queries/query-keys.ts`.
- [x] 3. [FE] Bell, dropdown and item (AC1, AC2, AC6, AC7, AC15): `F/components/notification-bell.tsx`, `F/components/notification-item.tsx`, `src/components/layout/header/header.tsx`, `src/app/[locale]/_components/app-header.tsx`, the six layouts, `src/messages/vi.json`; tests for the badge, the list requested only after opening, and the click target.
- [x] 4. [FE] Account tab (AC4, AC5, AC6, AC7): `F/components/notification-tab.tsx`, `src/constants/constants.ts`, `src/validations/account.schema.ts`, `src/app/[locale]/account/page.tsx`, `account/_components/account-sidebar.tsx`, `account/_components/account-content.tsx`, `src/messages/vi.json`; tests for the filters and states.
- [x] 5. [FE] Live updates (AC3, AC14, AC16): `F/components/notification-sync.tsx`, `src/constants/constants.ts`, `src/app/[locale]/layout.tsx`; test that listeners are added once and removed.
- [x] 6. [FE] Push configuration and service worker (AC10, AC12): `package.json` (`firebase`), `src/config/env.ts`, `.env.example`, `Dockerfile`, `src/app/firebase-messaging-sw.js/route.ts`; test that it answers 404 without configuration.
- [x] 7. [FE] Registration and "Turn on notifications" (AC8, AC9, AC11, AC12, AC16): `F/push.ts`, `F/components/notification-sync.tsx`, `F/components/notification-bell.tsx`; tests for no prompt on load and a single registration.
- [x] 8. [FE] Documentation: socket event, push variables and service worker in `docs/03-architecture/01-request-layer-and-errors.md`.

## 3. Verification

- [x] 9. [FE] `pnpm lint`, `pnpm type-check`, `pnpm test:run`, `pnpm build`.
- [x] 10. [Owner] Add the five `NEXT_PUBLIC_FIREBASE_*` values to the frontend `.env`.
- [ ] 11. [Owner + assistant] With both servers running: pay once and see the badge, the list and the push (hidden tab: system notification and its click; visible tab: none); Network tab on first load (AC15); light and dark, narrow and wide.

## 3.1. Staff Notifications (branch `feat/staff-notification` in both repositories, 2026-12-24)

- [x] 12. [FE] Admin bell and page (AC18): `src/app/[locale]/admin/_components/admin-bell.tsx`, `src/app/[locale]/admin/notifications/page.tsx`.
- [x] 13. [FE] A target per type, in the app and in the service worker (AC6, AC10, AC19): `F/notification.constants.ts`, `F/notification.util.ts`, `F/push.service-worker.ts`.
- [ ] 14. [Owner] With both servers running: leave a payment open past its time and see the notification of a staff account.

## 4. Manual Check Results

4.1. Verified by the owner: payment, the badge updated over the socket, the push.
4.2. Not verified yet: the click on a push, no system notification while a tab is visible, push after signing in again.
