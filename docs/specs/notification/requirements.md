# Notification: Requirements (Frontend)

> Repositories: `speprove-fe` (main work) and `speprove-be` (one text change, AC13).
> Builds on the backend spec `speprove-be/docs/specs/notification/`.
> Status: **Step 1: Requirements (approved by the owner)**.

---

## 1. Goal

Signed-in users see their notifications in the web app (header bell, dropdown, full list in the account page) and can receive browser push notifications while they are not looking at the site.

## 2. Context

### 2.1. Backend (`speprove-be`, already implemented, not committed yet)

2.1.1. `GET /api/v1/notification` (offset pagination, `page`, `limit`, `unreadOnly`, newest first), `GET /api/v1/notification/unread-count`, `PATCH /api/v1/notification/:id/read`, `PATCH /api/v1/notification/read-all`.
2.1.2. `POST` and `DELETE /api/v1/notification/device-token` (`{ fid, platform }`). Sign-out and session revocation already delete the user's registrations.
2.1.3. Socket event `notification:new` carries the new notification.
2.1.4. A push carries `title`, `body` and the data fields `type`, `notificationId`, `refType`, `refId`. It carries no link.
2.1.5. Only `payment_succeeded` is sent today. Its text is in English.

### 2.2. Frontend (`speprove-fe`)

2.2.1. There is no notification code and no `firebase` dependency.
2.2.2. The only locale is `vi`.
2.2.3. `SocketProvider` already holds an authenticated socket.

## 3. User Stories

3.1. As a user, I want to see how many notifications I have not read so that I know something happened.
3.2. As a user, I want to open the latest notifications from the header so that I can check them without leaving the page.
3.3. As a user, I want a list of all my notifications so that I can find an older one.
3.4. As a user, I want browser push notifications so that I learn about results while I am on another tab.

## 4. Acceptance Criteria

All criteria are `[FE]` unless marked otherwise.

### 4.1. Bell and Dropdown

- **AC1**: WHEN a signed-in user loads the app THEN the header shows a bell with the unread count, hidden at zero and shown as `99+` above 99. A signed-out visitor sees no bell.
- **AC2**: WHEN the user clicks the bell THEN a dropdown shows the 5 newest notifications, with unread ones visibly different, and a link to the full list. It has loading, empty and error states.
- **AC3**: WHEN `notification:new` arrives, or the socket reconnects, THEN the count and the lists update without a page reload.

### 4.2. Notification Tab

- **AC4**: WHEN the user opens the "Notifications" tab of the account page THEN it lists notifications newest first, paginated, with the filters "All" and "Unread" and loading, empty and error states. The page and filter survive a reload (URL). The list uses the width of the panel, like the credit log.
- **AC5**: WHEN a signed-out visitor opens that URL THEN they are sent to login and return to it afterwards.

### 4.3. Reading

- **AC6**: WHEN the user clicks a notification THEN it is marked as read and the app opens the page of its `type` (section 4.7). A type the app does not know is only marked as read.
- **AC7**: WHEN the user chooses "Mark all as read" THEN every notification is read and the badge disappears.

### 4.4. Web Push

- **AC8**: WHEN the browser supports push and permission has not been asked THEN the dropdown offers "Turn on notifications". The browser prompt appears only after the user clicks it, never on page load.
- **AC9**: WHEN a signed-in user has granted permission THEN every app load registers the Firebase Installation ID with the backend, without delaying rendering. A failure is silent and retried on the next load.
- **AC10**: WHEN a push arrives and no app tab is visible THEN the browser shows a system notification, and clicking it opens the app at the target of AC6.
- **AC11**: WHEN an app tab is visible THEN no system notification appears; the socket update of AC3 is the only signal.
- **AC12**: WHEN the browser lacks push support, permission is denied, or Firebase is not configured THEN everything else works and no error is shown.

### 4.5. Language

- **AC13** `[BE]`: WHEN the backend creates a notification THEN its title and body are in Vietnamese, for both the in-app list and the push.

### 4.6. Performance and Structure

- **AC14**: WHEN the app runs THEN nothing polls: notification data is fetched on load, on user action, on a socket event or reconnect, and by React Query's normal refetching.
- **AC15**: WHEN a page loads with the dropdown closed and outside the notification tab THEN the only requests added are the unread count and the registration of AC9, each once.
- **AC16**: WHEN components re-render, the user navigates or the socket reconnects THEN no socket listener is added twice, none survives sign-out, and the device is not registered again in the same app load.
- **AC17**: The code follows the existing chain and feature-slice pattern (`AGENTS.md`, `src/features/billing`), with no new state library and no copy of server data in Zustand.

### 4.7. Staff and Click Targets (added 2026-12-24)

- **AC18**: WHEN staff open the admin pages THEN the sidebar (the top bar on a phone) has the same bell, and "Xem tất cả" opens `/admin/notifications`, a page with the list of AC4.
- **AC19**: WHEN a notification or a push is clicked THEN the target depends on its `type`:

| `type`                                            | Opens                                |
| :------------------------------------------------ | :----------------------------------- |
| `payment_succeeded`, `assessment_failed_refunded` | The credit log                       |
| `mock_test_completed`, `level_test_failed`        | The result page of that test         |
| `payment_overdue`, `payment_underpaid`            | The payments, searched by order code |
| `scoring_failing`                                 | The dashboard                        |
| `forecast_missing`                                | The Forecast sets                    |

## 5. Out of Scope

5.1. The Android app.
5.2. Search, filtering by type and sort controls.
5.3. Deleting notifications; they expire after 90 days.
5.4. A preferences screen or an in-app switch to turn push off (the browser's site settings do this).
5.5. Admin announcements.

## 6. Decisions

6.1. The server text is written in Vietnamese by the backend (AC13).
6.2. No toast on arrival.
6.3. For a learner the full list is a tab of the account page, `/account?tab=notifications`. Staff have no such page, so theirs is `/admin/notifications`.
