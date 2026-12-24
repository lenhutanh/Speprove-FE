# Admin Credit Package: Requirements (Frontend)

> Repository: `speprove-fe` only. Branch: `feat/admin-credit-package`.
> Builds on the backend spec `speprove-be/docs/specs/admin-credit-package/` (branch `feat/admin-credit-package`). The frontend knows the backend only through the API contract of section 2; it starts after the backend tasks are done.
> Status: **Draft** (step 1, 2026-12-21). Waiting for approval.
> The unit is called **credit** in text and shown as the logo icon with the number, as the learner badges do. The API field keeps the name `points`.

---

## 1. Goal

Give authorized admins a screen at `/admin/credit-packages` to manage the credit packages (see every package, add a draft, change the price and the bonus percentage, activate, pause, delete a draft), show the bonus of a package to the learner on the payment screen, and remove the package section of the landing page.

## 2. API Contract Used

The contract is owned by the backend (`speprove-be/docs/08-integration-contracts/03-endpoint-index.md` once the work is done; until then its spec, requirements AC2 to AC9). Summary:

| Route                            | Permission              | Request                    | Answer                                                                       |
| :------------------------------- | :---------------------- | :------------------------- | :--------------------------------------------------------------------------- |
| `GET /credit-package`            | public                  | none                       | `ACTIVE` packages by ascending price: `{ id, amount, bonusPercent, points }` |
| `GET /credit-package/all`        | `CREDIT_PACKAGE:LIST`   | none                       | every package: `{ id, amount, bonusPercent, points, status, updatedAt }`     |
| `POST /credit-package`           | `CREDIT_PACKAGE:CREATE` | `{ amount, bonusPercent }` | `201`, the package as a `DRAFT`; `409` duplicate price; `422`                |
| `PUT /credit-package/:id`        | `CREDIT_PACKAGE:UPDATE` | `{ amount, bonusPercent }` | `200`; `404`, `409`, `422`                                                   |
| `PUT /credit-package/:id/status` | `CREDIT_PACKAGE:UPDATE` | `{ status }`               | `200`; `400` for a change that is not allowed; `404`, `422`                  |
| `DELETE /credit-package/:id`     | `CREDIT_PACKAGE:DELETE` | none                       | `200`; `409` when the package is not a `DRAFT`; `404`                        |

`status` is `DRAFT`, `ACTIVE` or `INACTIVE`. `DRAFT` goes to `ACTIVE`; `ACTIVE` and `INACTIVE` go to each other; nothing goes back to `DRAFT`. A package has no name and no description. `amount` is unique, in VND, 1,000 to 10,000,000 and a multiple of 100. `bonusPercent` is the bonus, a whole percentage of the base credit (0 to 100). `points` is the total credit the package gives: the backend computes it as the base credit of the price (100 VND for 1 credit) plus the bonus percentage of it, rounded down, so the frontend reads it and never sends it. Only the preview of the form needs the rate (D2).

## 3. Context

3.1. `src/features/billing/` has `credit-package.{api,query,type}.ts`: the type has `isActive`, which the backend removes, and only the public list is read. The status of a package is **its own** constant in `features/billing`; this feature does not import the content status (`CONTENT_STATUS` of `@/constants`), even though the values and the labels are the same.

3.2. The landing page (`pricing-section.tsx`) writes a text under each card by its position (`idx === 0 && t('pricing.pkg1')` to `pkg4`, a fallback for later cards, and two bullets that every card repeats). When a package is added, paused or deleted, the texts move to the wrong package. The payment screen (`package-card.tsx`) shows the price and the credit only.

3.3. The admin menu item "Gói Credit" (`/admin/credit-packages`) exists and is `disabled`. The other admin screens (voice, vocabulary, pricing) use the shared `DataTable` (with a `#` column), `RowActions`, `ConfirmDialog` and a form dialog.

3.4. The pricing screen shows the credit as the logo icon with the number. The unit in text is "credit".

## 4. User Stories

- As an admin, I want to see every package, in every status, with how many times it was bought, so that I can decide what to keep, change or hide.
- As an admin, I want to add a package as a draft, change its price or its bonus percentage, and activate it when it is ready, so that I can adjust the offer without a deploy.

## 5. Acceptance Criteria

### 5.1. Learner screens

- **AC1.** The landing page no longer has the section of the credit packages: the section, its texts (`pkg1` to `pkg4`, the fallback, the two bullets that every card repeats) and the keys `home.pricing` in `vi.json` are removed, and the next block takes the background that keeps the colors alternating. The packages show only on the payment screen (owner decision, 2026-12-21).
- **AC2.** The learner screens show a new set of packages within the normal refresh of the list (the query `staleTime`).
- **AC3.** WHEN a package has a bonus percentage above 0 THEN its card on the payment screen shows a label "+N%" with the percentage; a package with no bonus shows no label. The card still shows the price and the total credit (`points`).

### 5.2. Admin screen

- **AC4.** The page `/admin/credit-packages` (menu item "Gói credit") needs `CREDIT_PACKAGE:LIST`. It lists every package in the shared `DataTable` with the columns: the price, the bonus ("10%", or "Không"), the total credit, a status badge ("Bản nháp", "Hoạt động", "Tạm dừng", the labels of the other screens) and a row menu. There is no pagination (the list holds a few packages). Loading, error with a retry, and an empty state are shown.
- **AC5.** The button "Tạo gói" needs `CREDIT_PACKAGE:CREATE`. The row menu shows "Sửa", "Kích hoạt" (for a draft or a paused package) and "Tạm dừng" (for an active one) with `CREDIT_PACKAGE:UPDATE`, and "Xóa bản nháp" (for a draft only) with `CREDIT_PACKAGE:DELETE`. A hidden action is not drawn.
- **AC6.** The form dialog has the price and the bonus percentage, and shows the credit the learner gets while the admin types (D2). It validates the bounds and integers (the price is a multiple of 100, the percentage is from 0 to 100) before it sends, shows a refusal in Vietnamese (for example a price that is taken) with the dialog kept open, and on success closes, refreshes the list and shows a message. A new package says that it is a draft.
- **AC7.** Activating, pausing and deleting a draft each ask for a confirm that names the package by its price; activating also names the credit. WHEN pausing would leave no package `ACTIVE` THEN the confirm warns that learners will not be able to top up. Deleting a draft says that it cannot be restored.

### 5.3. Quality

- **AC8.** Tests cover the list states, the permissions, the form (valid, invalid, a price that is not a multiple of 100, server error), each confirm including the no-package-on warning, the bonus column, the label on the payment card (with and without a bonus) and the query hooks.
- **AC9.** The docs index is updated. `pnpm lint`, `pnpm format:check`, `pnpm type-check` and `pnpm test` show no new problem against `main`, and `pnpm build` passes.

## 6. Out of Scope

- A name, a description, a label that the admin types, a display order, and any translation of them for a package.
- A bonus that the frontend computes, a warning that a package is a worse offer than another, and editing the rate of exchange (it is a constant of the backend).
- The learner texts that say "điểm" for credit on other screens (for example "Nạp điểm"): a separate rename.
- Revenue per package and a payment list: the admin payments screen ("Giao dịch").
- Changing the payment flow, the QR screen or the credit log.

## 7. Decisions

- **D1. The landing page has no package section** (AC1). A visitor who does not know what credit buys cannot judge a price, and the cards held only the price and the credit once the texts were gone. The payment screen is where a learner chooses a package. Cost: the home page no longer shows the offer.
- **D2. The bonus is a percentage from the backend** (AC3, AC4, AC6). The backend has a fixed rate (100 VND for 1 credit) and a `bonusPercent` on each package (backend D7), so the label "+10%" on the card is real data, not a value computed against another package. Every saved package is shown with the `points` of the backend. The form alone counts the credit itself (`computePoints`, with the same rounding), so that the admin sees what learners get before saving (admin redesign, 2026-12-24). Cost: the rate is written in both repos (`VND_PER_CREDIT`) and changes in both.

## 8. Numbering

The first version of this spec had one numbering for both repos and a computed bonus label and a worse-rate warning (all removed). The old AC13 is AC1, AC14 is AC2, AC15 is AC4, AC16 is AC5, AC17 is AC6, AC18 is AC7, AC22 is AC8 and the frontend part of AC23 is AC9; AC3 (the label of the bonus on the payment card) is new.
