# Admin Access: Design (Frontend)

> Implements the spec in `speprove-be/docs/specs/admin-access/` (requirements, design and tasks). Repository: `speprove-fe`.
> The backend owns the contract (design 2.5 there); this page owns the screens. The AC numbers are those of the requirements.

## 1. Screens

| Route                | Permission              | Screen                                                                                                      |
| :------------------- | :---------------------- | :---------------------------------------------------------------------------------------------------------- |
| `/admin/accounts`    | `ACCOUNT:LIST`          | Accounts: search, filter by status and group, lock or unlock, move to another group                         |
| `/admin/groups`      | `GROUP:LIST`            | Groups: list with permission count and member count; create, edit and delete                                |
| `/admin/permissions` | `PERMISSION_GROUP:LIST` | Permissions: the permission groups beside the permissions of the selected one; create, edit and delete them |

The nav group "Người dùng & Quyền" holds them as "Tài khoản", "Nhóm quyền" and "Quyền hạn".

## 2. Code

All under `src/features/account/`.

| File                                                     | Role                                                                                                                                                                            |
| :------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `account.type.ts`, `group.type.ts`, `permission.type.ts` | `AdminAccount`, `AdminGroup`, `Permission`, `AdminPermissionGroup`, the list query and the payloads                                                                             |
| `account.api.ts`                                         | `accountApi`, `groupAdminApi`, `permissionAdminApi`, `permissionGroupAdminApi`                                                                                                  |
| `account.query.ts`                                       | Keys and hooks. Moving an account also invalidates the groups (member counts); changing a permission or a permission group also invalidates the groups (their permission lists) |
| `group.schema.ts`, `permission.schema.ts`                | Form schemas; the limits and the code pattern are in `group.constants.ts` and `permission.constants.ts`                                                                         |
| `hooks/use-account-filters.ts`                           | Filters held in the address                                                                                                                                                     |
| `hooks/use-{account,group,permission}-actions.ts`        | The confirms of lock, unlock and delete                                                                                                                                         |
| `hooks/use-can-hold.ts`                                  | Whether the signed-in admin holds a list of codes; always true for a super admin                                                                                                |
| `components/admin/account-*.tsx`                         | Columns, filter bar, list view, move dialog                                                                                                                                     |
| `components/admin/group-*.tsx`, `permission-picker.tsx`  | Columns, list view, form dialog, permission cards                                                                                                                               |
| `components/admin/permission-*.tsx`                      | Columns, dialogs and list view of the Quyền hạn screen                                                                                                                          |

Permission codes are in `src/constants/permission.ts`.

## 3. Screens in Detail

### 3.1. Tài khoản

A table with search, filters by status and group, and pages held in the address. Columns: account (avatar, name, email), group, status, credit, created date. Row menu: Khóa or Mở khóa (`ACCOUNT:UPDATE_STATUS`) with a confirm that says the person is signed out at once, and Đổi nhóm (`ACCOUNT:ASSIGN_GROUP`) with a dialog that holds a select of the groups. The group filter and Đổi nhóm need `GROUP:LIST` as well (AC5). There is no menu on a super admin, on the own row, or, unless the signed-in admin is a super admin, on a member of `Admin`. A group that holds a permission the admin lacks is disabled in the dialog. Accounts have no delete; an admin locks the account.

### 3.2. Nhóm quyền

A table with name, description, type ("Hệ thống" or "Tùy chỉnh"), permission count and member count. One dialog creates and edits: name (read only for a system group), description, and the permissions in one card per permission group, with a "select all" that has a half state. The boxes of `Admin` are ticked and disabled; a permission the admin lacks cannot be ticked, and one the group already has can stay. Delete is hidden for a system group and disabled with the count while the group has members. The screen says that members receive the new permissions at their next token.

### 3.3. Quyền hạn

Two tables side by side from `lg`, stacked below it: the permission groups on the left, the permissions of the selected group on the right (the first group is selected on load). A badge says "Đang dùng" (in use) or "Chưa dùng". The delete of a permission in use is disabled and its code is read only; everything else can be edited. The confirm of a delete says how many groups hold the permission. A permission group with permissions cannot be deleted. The page says that a permission that is not in use only gates the web app and that `Admin` receives every new permission; the toast after a delete says how many groups lost it.

### 3.4. Shared rules

- `src/constants/permission.ts` lists every code once, grouped by resource (`PERMISSION.TOPIC.DELETE` is `'TOPIC:DELETE'`). The nav, the page guards, the row menus and the buttons are gated by the code of their own action.
- A super admin holds every permission, so the limits on what an admin lacks do not apply to it.
- Without `GROUP:LIST` the list of groups is not requested.
- Save in the edit dialogs stays off until something changes. A field that is read only is not sent.
- A `409` on the name of a group shows on the name field.

## 4. Tests

- `account-list-view.test.tsx`, `group-list-view.test.tsx`, `permission-list-view.test.tsx`: loading, error with retry, menus by permission, hidden and disabled items, each confirm, the dialogs.
- `group.schema.test.ts`, `permission.schema.test.ts`: limits and the code pattern.
