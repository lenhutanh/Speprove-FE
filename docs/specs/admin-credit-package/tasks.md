# Admin Credit Package: Tasks (Frontend)

> Implements [requirements.md](./requirements.md) and [design.md](./design.md), in `speprove-fe`.
> Status: **Draft** (step 3, 2026-12-21). Waiting for approval. These tasks start after the last task of the backend (`speprove-be/docs/specs/admin-credit-package/tasks.md`), because they use its contract. Do not commit unless the owner asks.
> The status of a package is its own constant in `features/billing`; no task imports `CONTENT_STATUS` of `@/constants`.

---

## 1. Setup

- [x] 1.1. Fetch, then create the branch `feat/admin-credit-package` from `feat/pricing` (rebased on the current `origin/main`, with admin vocabulary merged); both change the admin nav, the testing fixtures and the docs index. Run `git fetch` and `git status` first.

## 2. Data

- [x] 2.1. Constants and types: new `src/features/billing/credit-package.constants.ts`; in `credit-package.type.ts` remove `isActive`, add `bonusPercent`, `AdminCreditPackage` and `CreditPackagePayload` (AC4)
- [x] 2.2. Schema: new `credit-package.schema.ts` and `credit-package.schema.test.ts` (the price is an integer and a multiple of 100, the bonus percentage is an integer from 0 to 100) (AC6, AC8)
- [x] 2.3. API and query: add `creditPackageAdminApi` to `credit-package.api.ts`; in `credit-package.query.ts` add `adminAll` to the keys and the hooks `useAdminCreditPackageListQuery` and the four mutations, each invalidating `adminAll` and the public list; add the MSW handlers and the fixture in `src/testing` (`bonusPercent`, no `isActive`), and a query test (AC2, AC4, AC8)
- [x] 2.4. Helper: new `credit-package.util.ts` and `credit-package.util.test.ts` with `isLastActive`; the test covers one `ACTIVE` package, several, none, and a list that holds other statuses (AC7)

## 3. Admin screen

- [x] 3.1. Actions hook: new `hooks/use-credit-package-actions.ts` for activate, pause and delete a draft, with the confirm texts of AC7 (AC7)
- [x] 3.2. Columns and form: new `components/admin/credit-package-columns.tsx` (`#`, price, bonus percentage, total credit with the logo icon, status badge, last change, row menu by permission) and `credit-package-form-dialog.tsx` (price and bonus, the draft notice, server errors kept in the dialog) (AC4, AC5, AC6)
- [x] 3.3. List view and page: new `components/admin/credit-package-list-view.tsx` (+ test for loading, error, empty, permissions, the bonus column, form valid and invalid, server error, each confirm) and `src/app/[locale]/admin/credit-packages/page.tsx` with `PermissionGuard` on `LIST` (AC4 to AC8)
- [x] 3.4. Admin menu: in `admin-nav.ts` enable "Gói Credit" with the permission `CREDIT_PACKAGE_PERMISSION.LIST`; the route `adminCreditPackages` already exists in `src/routes/index.ts` (AC4)

## 4. Learner screens

- [x] 4.1. Landing: delete `pricing-section.tsx`, its use in `landing-page-client.tsx` and the `home.pricing` keys of `vi.json`; the FAQ block takes `bg-card` so that the colors still alternate (AC1)
- [x] 4.2. Payment card: `package-card.tsx` shows "+{bonusPercent}%" when the percentage is above 0 and nothing otherwise; tests for a package with and without a bonus; check that `payment-view.tsx` and its test pass with the new `CreditPackage` type (AC2, AC3, AC8)

## 5. Docs and checks

- [x] 5.1. Add the row for the admin credit packages to `docs/layout-and-index.md`, keeping the column widths of the table (AC9)
- [x] 5.2. Run `pnpm test`, `pnpm lint`, `pnpm format:check`, `pnpm type-check` and `pnpm build`. Compare with the baseline of `feat/pricing` on the current `main` (495 tests passed, 44 lint warnings, 0 type errors); report any difference (AC8, AC9)

## 6. Verification

- [ ] 6.1. Manual check by the owner, against the backend of the same branch name: as an admin add a package (draft) with a price and a bonus percentage, activate it, change them, pause it, activate it again, delete a draft, try a duplicate price and a price that is not a multiple of 100; as a learner check that the payment screen lists the `ACTIVE` packages only, with the bonus label where there is a bonus; as an admin without a permission check that the menu item, the page and the actions are hidden (AC2 to AC7)
- [ ] 6.2. Final summary: each AC1 to AC9 mapped to what was done, and anything left over

---

## Acceptance Criteria Coverage

| AC  | Tasks                   |
| :-- | :---------------------- |
| AC1 | 4.1                     |
| AC2 | 2.3, 4.2                |
| AC3 | 4.2                     |
| AC4 | 2.1, 2.3, 3.2, 3.3, 3.4 |
| AC5 | 3.2, 3.3                |
| AC6 | 2.2, 3.2, 3.3           |
| AC7 | 2.4, 3.1, 3.3           |
| AC8 | 2.2, 2.3, 3.3, 4.2, 5.2 |
| AC9 | 5.1, 5.2                |
