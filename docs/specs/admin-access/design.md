# Admin Access: Design (Frontend)

> Implements the spec in `speprove-be/docs/specs/admin-access/` (requirements, design and tasks). Repository: `speprove-fe`.
> The backend owns the contract (design 2.5 there); this page owns the screens. The AC numbers are those of the requirements.

## 1. Screens

| Route                | Permission              | Screen                                                                                                                                                      |
| :------------------- | :---------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/admin/accounts`    | `ACCOUNT:LIST`          | Accounts: search, filter by status and group, lock or unlock, move to another group                                                                         |
| `/admin/groups`      | `GROUP:LIST`            | Groups: list with permission count and member count; create and delete                                                                                      |
| `/admin/groups/[id]` | `GROUP:LIST`            | One group: its name, what it is for, and its permissions, one card per section. Admin is read only; the group of the learners can only lose permissions     |
| `/admin/permissions` | `PERMISSION_GROUP:LIST` | Permissions: one table with search and filters by section and by use; create, edit and delete them. The sections (permission groups) are edited in a dialog |
| `/admin/account`     | none                    | The signed-in staff member: name, picture, phone, email and password                                                                                        |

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
| `components/admin/account-*.tsx`                         | List view, move dialog                                                                                                                                                          |
| `components/admin/group-*.tsx`, `permission-picker.tsx`  | List view, create dialog, page of a group, permission cards                                                                                                                     |
| `components/admin/permission-*.tsx`                      | Columns, dialogs and list view of the Quyền hạn screen                                                                                                                          |

Permission codes are in `src/constants/permission.ts`.

## 3. Screens in Detail

### 3.1. Tài khoản

Columns: account (picture, name, email), group, credit, created date, status. Filters: search, group, status. Row menu: Đổi nhóm (`ACCOUNT:ASSIGN_GROUP`) opens a dialog with a select of the groups, and Khóa tài khoản or Mở khóa (`ACCOUNT:UPDATE_STATUS`) asks first and says that the person is signed out at once. The group filter and Đổi nhóm need `GROUP:LIST` as well (AC5). There is no menu on a super admin, on the own row, or, unless the signed-in admin is a super admin, on a member of `Admin`. A group that holds a permission the admin lacks is disabled in the dialog. An account whose group is gone shows "Chưa có nhóm". Accounts have no delete; an admin locks the account.

### 3.2. Nhóm quyền

Columns: name (with "Hệ thống" on a system group), what the group is for, permission count, member count. `Admin` has no link and no menu: it always holds everything. "Tạo nhóm" asks for the name and the purpose, creates an empty group and opens its page.

The page of a group holds the name (left out for a system group), the purpose and one card per section. The title of a card ticks the whole section and has a half state. A permission the admin lacks cannot be ticked, and one the group already has can be taken away. The group of the learners cannot get a permission, because every learner would become staff. The page says that members receive the new permissions at their next sign-in. The delete is disabled, with the reason as its label, on a system group and while the group has members.

### 3.3. Quyền hạn

One table: permission (name and code), section, status ("Đang dùng" or "Chưa dùng"). The backend answers the whole catalogue, so the search and the filters work on the page. The delete of a permission in use is disabled and the form leaves its code out. The confirm of a delete says how many groups lose the permission. "Sửa các mục" opens the sections (the permission groups): add one, rename one in its row, delete one that is empty.

### 3.4. Tài khoản của bạn

The signed-in staff member sees the name, picture, group, email and phone number, and edits them with the forms of the learner account page, without the part where learners introduce themselves. The password form opens in place.

### 3.5. Shared rules

- `src/constants/permission.ts` lists every code once, grouped by resource (`PERMISSION.TOPIC.DELETE` is `'TOPIC:DELETE'`). The nav, the page guards, the row menus and the buttons are gated by the code of their own action.
- A super admin holds every permission, so the limits on what an admin lacks do not apply to it.
- Without `GROUP:LIST` the list of groups is not requested.
- Save in the edit dialogs stays off until something changes. A field that is read only is not sent.
- A refusal of the server shows inside the form, in Vietnamese, one sentence for each error code.

## 4. Tests

- `account-list-view.test.tsx`, `group-list-view.test.tsx`, `group-detail-view.test.tsx`, `permission-list-view.test.tsx`, `admin-profile-view.test.tsx`: loading, error with retry, menus by permission, hidden and disabled items, each confirm, the dialogs.
- `group.schema.test.ts`, `permission.schema.test.ts`: limits and the code pattern.
