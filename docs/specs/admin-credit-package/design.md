# Admin Credit Package: Design (Frontend)

> Implements [requirements.md](./requirements.md). Repository: `speprove-fe`.
> Status: **Draft** (step 2, 2026-12-21). Waiting for approval.
> The status of a package is **its own** constant in `features/billing`; nothing imports `CONTENT_STATUS` of `@/constants`.

---

## 1. Overview

`features/billing` gets the admin side of the credit package: types, schema, api, query, an actions hook and the screen at `/admin/credit-packages`, in the pattern of the voice and pricing screens. The payment card shows the bonus of a package when it has one, and the landing page loses its package section.

The backend owns the rate (100 VND for 1 credit) and sends `bonusPercent` and the total `points` (backend design D7). The frontend reads them for every saved package. Only the form counts the credit of a price, as a preview (requirements D2).

Alternatives considered:

- **A bonus computed in the browser** (a percentage against the cheapest package): rejected. It was not data, and it moved when a package was paused (requirements D2).
- **A new table component:** rejected. The shared `DataTable`, `RowActions`, `ConfirmDialog` and the form dialog pattern of the voice screen are reused.

## 2. Files

All under `src/features/billing/` unless stated.

| File                                                                                                                   | Change                                                                                                                                                                                                                                                                                      |
| :--------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `credit-package.constants.ts` (new)                                                                                    | `CREDIT_PACKAGE_STATUS` (`DRAFT`, `ACTIVE`, `INACTIVE`), `CREDIT_PACKAGE_LIMITS` (`AMOUNT_MIN`, `AMOUNT_MAX`, `AMOUNT_STEP` 100, `BONUS_PERCENT_MAX`), `CREDIT_PACKAGE_PERMISSION` (`LIST`, `CREATE`, `UPDATE`, `DELETE`)                                                                   |
| `credit-package.type.ts`                                                                                               | `CreditPackage` becomes `{ id, amount, bonusPercent, points }` (no `isActive`); add `AdminCreditPackage` (`status`, `updatedAt`) and `CreditPackagePayload` (`amount`, `bonusPercent`)                                                                                                      |
| `credit-package.schema.ts` + test (new)                                                                                | `creditPackageSchema`: `amount` integer 1,000 to 10,000,000 and a multiple of 100, `bonusPercent` integer 0 to 100, with messages that say credit                                                                                                                                           |
| `credit-package.api.ts`                                                                                                | Add `creditPackageAdminApi`: `getAll`, `create`, `update`, `setStatus`, `remove`                                                                                                                                                                                                            |
| `credit-package.query.ts`                                                                                              | `creditPackageKeys` gets `adminAll`; `useAdminCreditPackageListQuery` and the mutations `useCreateCreditPackageMutation`, `useUpdateCreditPackageMutation`, `useSetCreditPackageStatusMutation`, `useDeleteCreditPackageMutation`; each mutation invalidates `adminAll` and the public list |
| `credit-package.util.ts` + test (new)                                                                                  | `isLastActive(packages, id)` (the package is the only `ACTIVE` one, AC7) and `computePoints(amount, bonusPercent)` (the preview, D2)                                                                                                                                                        |
| `hooks/use-credit-package-actions.ts` (new)                                                                            | Pending action and `ConfirmDialog` props for activate, pause and delete a draft, in the pattern of `use-voice-actions.ts`                                                                                                                                                                   |
| `components/admin/credit-package-form-dialog.tsx`, `credit-package-list-view.tsx` (new)                                | The screen of 3                                                                                                                                                                                                                                                                             |
| `components/package-card.tsx`                                                                                          | The bonus label (4)                                                                                                                                                                                                                                                                         |
| `src/app/[locale]/admin/credit-packages/page.tsx` (new)                                                                | `PermissionGuard` with `LIST` around the list view                                                                                                                                                                                                                                          |
| `src/app/[locale]/admin/_components/admin-nav.ts`                                                                      | Remove `disabled` from "Gói Credit" and set its permission to `CREDIT_PACKAGE_PERMISSION.LIST`                                                                                                                                                                                              |
| `src/app/[locale]/(home)/_components/pricing-section.tsx` (deleted), `landing-page-client.tsx`, `src/messages/vi.json` | Landing (4)                                                                                                                                                                                                                                                                                 |
| `src/testing/fixtures/billing.ts`, MSW handlers in `src/testing`                                                       | The new shape and the admin routes                                                                                                                                                                                                                                                          |

## 3. Admin Screen (AC4 to AC7)

- **List view** (`credit-package-list-view.tsx`): `PageHeader` "Gói credit", the button "Tạo gói" inside `HasPermission(CREATE)`, then the shared `DataTable` without pagination with the columns of AC4. The credit is `Credit`, the status is `StatusBadge`; the table shows its own loading, empty and error states.
- **Row menu** (AC5): `RowActions` with "Sửa", "Kích hoạt" (status `DRAFT` or `INACTIVE`), "Tạm dừng" (`ACTIVE`) and "Xóa bản nháp" (`DRAFT` only), each with its permission.
- **Form dialog** (AC6): `FormDialog` with the price and the bonus percentage, `react-hook-form` and `creditPackageSchema`, and the line "Người học nhận 575 credit" that follows what is typed. `describeError` words a refusal inside the form and the dialog stays open. A new package says "Gói mới là bản nháp, kích hoạt thì người học mới mua được."; an edit says that payments already made keep their credit.
- **Confirms** (AC7): `useConfirmAction` per action, naming the package by its price. Activating says what learners will buy. Pausing the only `ACTIVE` package (`isLastActive`) says that learners cannot top up until another package is active; deleting a draft says that it cannot be restored.

## 4. Learner Screens and Landing (AC1 to AC3)

- **Landing** (AC1): `pricing-section.tsx` is deleted, with its use in `landing-page-client.tsx` and the keys `home.pricing` of `vi.json` (`vi.d.json.ts` is generated and ignored by git). The FAQ block takes the background `bg-card`, so that the blocks still alternate, and the comments of the blocks are renumbered. Nothing else reads the keys.
- **Payment card** (AC3): `PackageCard` shows a small label "+{bonusPercent}%" beside the credit when `pkg.bonusPercent > 0`, and nothing when it is 0. `payment-view.tsx` passes the package as it is; no computation.
- **Refresh** (AC2): the `staleTime` of the public list is the default 30 seconds.

## 5. Data Flow

1. The admin opens `/admin/credit-packages`; the page reads `GET /credit-package/all`.
2. A mutation (create, update, status, delete) sends its request; on success it invalidates the admin list and the public list, so both screens read again.
3. The learner payment screen reads `GET /credit-package` and shows each package with its price, its total credit and, when it has one, its bonus.

## 6. Error Handling and Edge Cases

| Case                                                       | Behaviour                                                                    |
| :--------------------------------------------------------- | :--------------------------------------------------------------------------- |
| Duplicate price (`409`)                                    | "Đã có gói khác cùng giá này." is shown and the dialog stays open            |
| A price that is not a multiple of 100                      | The schema refuses it before the request; the server answers `422` otherwise |
| Delete of a package that became `ACTIVE` meanwhile (`409`) | The message says to pause it instead                                         |
| A change that is not allowed (`400`)                       | The message says that it was not done                                        |
| No package is `ACTIVE`                                     | The payment screen shows its empty state; the admin confirm of pausing warns |
| A user without `LIST` opens the page                       | `PermissionGuard` shows the usual no-access screen                           |
| The list is loading or fails                               | Skeleton, or an error with a retry                                           |

## 7. Risks and Migration

- **Order of work:** the backend removes `isActive` from the public list and adds `bonusPercent`. Until this frontend is merged with it, the old types read a field that is gone. Both are done on the same branch name and merged together.
- **The first visit** of the page on a database without the new permissions shows the no-access screen: the owner seeds again, or adds `CREDIT_PACKAGE:LIST`, `UPDATE`, `DELETE` and the packages by hand.
- **The wording:** the learner screens still say "điểm" in other places (out of scope); the new admin texts say "credit".

## 8. Acceptance Criteria Map

| AC         | Part  |
| :--------- | :---- |
| AC1 to AC3 | 4     |
| AC4 to AC7 | 3     |
| AC8, AC9   | tasks |
