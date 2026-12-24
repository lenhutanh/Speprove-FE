# Notification: Design (Frontend)

> Repositories: `speprove-fe`; `speprove-be` for section 4.
> Status: **Step 2: Design (approved by the owner)**.

---

## 1. Overview

1.1. A feature slice `src/features/notification/`, laid out like `src/features/billing/`. Server state lives only in React Query; there is no Zustand store.
1.2. The socket is the live signal: an event only invalidates the notification queries.
1.3. Push uses the official `firebase` web SDK (new dependency) with Firebase Installation IDs. The SDK is imported dynamically, so a visitor without push does not download it.

## 2. Frontend Changes

### 2.1. Data Chain (AC1, AC2, AC4, AC6, AC7, AC17)

2.1.1. `notification.type.ts`: `NotificationItem` (`id`, `type`, `title`, `body`, `refType?`, `refId?`, `readAt`, `createdAt`). An unknown `type` renders with a generic icon.
2.1.2. `notification.api.ts`: `getList({ page, limit, unreadOnly })`, `getUnreadCount()`, `markAsRead(id)`, `markAllAsRead()`, `registerDevice({ fid, platform: 'WEB' })`, all through `apiClient`.
2.1.3. `src/queries/query-keys.ts`: `notificationKeys` = `all: ['notification']`, `list(params)`, `unreadCount()`, both prefixed by `all`.
2.1.4. `notification.query.ts`: `useUnreadCountQuery(enabled)`, `useNotificationListQuery(params)` (keeps the previous page while the next loads), `useMarkAsReadMutation()`, `useMarkAllAsReadMutation()`. Both mutations invalidate `notificationKeys.all`.
2.1.5. `src/validations/account.schema.ts`: `notificationPageSchema` extends `accountPageSchema` with `unread` (`true`, optional) and `page`, like `creditLogPageSchema`. The filter is not named `tab`, which the account page already uses.
2.1.6. `notification.constants.ts`: `NOTIFICATION_TARGETS` maps a `type` to a path (AC19). `{refId}` and `{refCode}` in a path are fields of the notification; `getNotificationPath` fills them in for the app, and the service worker does the same from the push data.

### 2.2. UI (AC1, AC2, AC4 to AC8)

2.2.1. `components/notification-bell.tsx`, shown next to `PointsBadge`. Shared layers may not import features, so `Header` takes a `notifications` slot and `src/app/[locale]/_components/app-header.tsx`, used by every layout, fills it, on all screen widths. Renders nothing when signed out. It has an `aria-label` with the unread count.
2.2.2. It uses the existing `DropdownMenu`. The list lives in the menu content, which is mounted only while open, so the list is requested only on click. Contents: "Mark all as read", 5 items, "Turn on notifications" (when AC8 applies), "View all".
2.2.3. The dropdown is split into `notification-menu.tsx` and `enable-push-item.tsx`; opening an item is `hooks/use-open-notification.ts`; push files are `push.config.ts`, `push.client.ts` and `push.service-worker.ts`. `components/notification-item.tsx` is shared by the dropdown and the page. Time uses `date-fns` with the `vi` locale. A click marks an unread item as read without waiting and then navigates if the type has a target.
2.2.4. Account tab `notifications`: added to `ACCOUNT_TAB_KEYS`, `account-sidebar.tsx`, `account-content.tsx`. `account/page.tsx` needs no change: it only reads `tab`, and the notification tab parses its own parameters. `components/notification-tab.tsx` uses the panel width, like the credit log tab, and the existing `Tabs` (All, Unread), `AppPagination`, `Skeleton`, `Empty` and an error with retry. When marking items under "Unread" leaves the current page past the end, it moves to the last page.
2.2.5. No new route: `/account` is already private. Texts go in `src/messages/vi.json`.
2.2.6. Reused as they are, with no change to `src/components/ui/`: `DropdownMenu`, `Button`, `Badge`, `Tabs`, `Skeleton`, `Empty` from `components/ui`; `AppPagination` from `components/shared/pagination`; `useValidatedSearchParams`; `logger`. No new UI primitive is added.

2.2.7. Admin (AC18): `AdminBell` in `src/app/[locale]/admin/_components/` is the same bell with `listPath='/admin/notifications'`; that page shows `NotificationTab` under a `PageHeader`.

### 2.3. Live Updates (AC3, AC14 to AC16)

2.3.1. `components/notification-sync.tsx` renders nothing and is mounted once, inside `SocketProvider` in the locale layout.
2.3.2. In one effect keyed on `socket`: `socket.on(SOCKET_EVENTS.NOTIFICATION_NEW, ...)` and `socket.io.on('reconnect', ...)`, both invalidating `notificationKeys.all`, both removed in the cleanup. `reconnect` (not `connect`) avoids a second count request on first load.
2.3.3. No polling. Reads made in another tab appear through React Query's refetch on window focus (`staleTime` 30 seconds).
2.3.4. Sign-out already removes the cached queries.

### 2.4. Web Push (AC8 to AC12)

2.4.1. `src/config/env.ts` and `.env.example`: optional `NEXT_PUBLIC_FIREBASE_API_KEY`, `_PROJECT_ID`, `_MESSAGING_SENDER_ID`, `_APP_ID`, `_VAPID_KEY`. Push is off unless all five are set. The `Dockerfile` declares them as build arguments.
2.4.2. `src/app/firebase-messaging-sw.js/route.ts` (`force-static`) returns the service worker with the configuration injected, since a file in `public/` cannot read the environment; 404 when push is off. It loads the compat SDK from `gstatic.com` at the version `SDK_VERSION` of the installed package.
2.4.3. In that worker, a `notificationclick` listener is added **before** `firebase.messaging()`: the SDK's own listener stops the event and does nothing without a link. Ours closes the notification, then focuses an open tab and navigates it, or opens one, at `NOTIFICATION_TARGETS[type]`, else `/account?tab=notifications`. Clicking a push does not mark it as read.
2.4.4. AC11 needs no code: the SDK shows no system notification while a tab is visible, and the app does not subscribe to `onMessage`.
2.4.5. `push.client.ts`: `getPushState()` (`unsupported`, `default`, `denied`, `granted`) and `registerDevice()` (subscribe `onRegistered` once, register the service worker, call `register` with the VAPID key).
2.4.6. `NotificationSync` calls `registerDevice()` when the user is signed in **and** permission is already `granted`, because `register()` itself would otherwise prompt. A ref prevents a second call and is reset on sign-out, since the backend deleted the registration.
2.4.7. "Turn on notifications" calls `Notification.requestPermission()` first, directly in the click handler (browsers require the user gesture), then `registerDevice()`.
2.4.8. Every failure is logged with `logger` and swallowed.

## 3. Data Flow

```mermaid
sequenceDiagram
  participant FE
  participant BE
  participant FCM
  FE->>BE: GET unread-count
  FE->>FCM: register (permission granted)
  FCM-->>FE: onRegistered(fid)
  FE->>BE: POST device-token
  BE-->>FE: socket notification:new
  FE->>BE: refetch count (and open list)
  BE->>FCM: send push
  FCM-->>FE: system notification (no visible tab)
```

## 4. Backend Change (AC13)

4.1. `src/modules/notification/templates/notification-template.builder.ts`: title `Thanh toán thành công`, body `Bạn đã được cộng {credits} điểm vào tài khoản.` ("điểm" is the word the web already uses). No contract change. Tests that assert the English text follow.

## 5. Error Handling and Edge Cases

| Case                                       | Behaviour                                             |
| :----------------------------------------- | :---------------------------------------------------- |
| Count request fails                        | Bell without a badge                                  |
| List request fails                         | Message with a retry button                           |
| Mark as read fails                         | Navigation still happens; the item stays unread       |
| Push unsupported, denied or not configured | The button is hidden; everything else works           |
| Same browser, another account              | The backend moves the registration to the new account |
| Push clicked after the session ended       | The target page sends the visitor to login            |

## 6. Testing

6.1. Vitest, with the existing MSW setup: listeners added once and removed (AC16); the list requested only after the bell opens (AC15); `register` not called while permission is `default` and called once when `granted` (AC8, AC9, AC16); target mapping (AC6); tab filters and states (AC4).
6.2. Manual: Network tab on page load (AC15), a real push with a hidden and a visible tab (AC10, AC11), light and dark, narrow and wide.

## 7. Risks

7.1. The click handler reads the push data from `event.notification.data.FCM_MSG`, an internal key of the SDK. An SDK upgrade must re-check the click. The documented alternative, a link sent by the backend, requires HTTPS and would not work on `localhost`.
7.2. The Content Security Policy is report-only today. Enforcing it later must allow `gstatic.com` for the service worker.
7.3. The production build needs the five variables; without them push is silently off.
