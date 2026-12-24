# UI Components & shadcn/ui Architecture

> Updated on `refactor/shared-ui` (Branch 7).

## 1. Component Directory Layout (`src/components/`)

Shared UI is organized into five single-purpose directories:

| Directory                   | Responsibility                                                                                                                                                                                   | Rules                                                                                                                    |
| :-------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `src/components/ui/`        | Pure shadcn/ui primitives (`button`, `dialog`, `field`, `tabs`, ...)                                                                                                                             | No business logic or app-specific wrappers. Unified on `radix-ui` and `cn`.                                              |
| `src/components/form/`      | 5 thin RHF + `ui/field` form wrappers (`Form`, `FormInput`, `FormPasswordInput`, `FormTextarea`, `FormSelect`)                                                                                   | See [05-forms-and-validation/01-forms-with-field-and-rhf.md](../05-forms-and-validation/01-forms-with-field-and-rhf.md). |
| `src/components/layout/`    | Shell & navigation (`app-shell.tsx`, `learner-sidebar.tsx`, `bottom-nav.tsx`, `account-menu.tsx`, `header/`, `footer/`, `container.tsx`); the learner pages are listed once, in `learner-nav.ts` | Shared across route groups.                                                                                              |
| `src/components/shared/`    | Reusable app-level UI (`ConfirmDialog`, `InsufficientBalanceDialog`, `AudioPlayer`, `SearchInput`, `AppPagination`, `recorder/`, `loading/`)                                                     | Must never import from `@/features/*` (enforced by ESLint).                                                              |
| `src/components/providers/` | Root client providers (`QueryProvider`, `SocketProvider`, `ThemeProvider`)                                                                                                                       | Mounted in `[locale]/layout.tsx`.                                                                                        |

---

## 2. Styling & Primitive Conventions

- **Class merging:** Uses shadcn's `cn` package (`cn@0.5.2`) directly (`import { cn } from 'cn'`), configured in `components.json` (`"utils": "cn"`). `clsx`, `tailwind-merge`, and `src/lib/utils.ts` have been removed.
- **Radix UI:** All primitives import from the unified `radix-ui` package (`Slot.Root`, `Dialog`, `AlertDialog`, `Popover`, etc.). All legacy `@radix-ui/react-*` packages, `@base-ui/react`, and unused `combobox.tsx` / `calendar.tsx` have been removed.
- **Updating shadcn primitives:** Run `pnpm dlx shadcn@latest add <name> --dry-run --diff` before overwriting any file in `src/components/ui/`.
- **Local differences from the registry** (`new-york-v4`, compared on 2026-12-06; keep them when updating): `dialog` (footer style), `pagination` (translated labels). Import order and class order are not differences.

---

## 3. Reusable Shared Patterns

- **`AudioPlayer` and `SoundButton` (`src/components/shared/audio-player.tsx`):** The player is for a whole recording (play, move, time); the button is for a short sound such as a word, a question or a sample, and starts again on every press. Both use the hook `useAudio`, which lets one sound play at a time. A screen that follows the sound (lit words) calls `useAudio` itself and shows `AudioBar`.
- **`RecordButton` (`src/components/shared/recorder/`):** The only button that records: microphone, stop, time left and voice level. The caller shows the errors of `useRecorder` (`errorKind`).
- **`MicrophoneCheck` (`src/components/shared/sound-check/`):** The only test of a microphone: choose the device, speak, watch the level, listen back. The mock test room and the account page show it.
- **`ChoiceRow` (`src/components/shared/choice-row.tsx`):** One answer of a radio group shown as a card: title, note and something at the end, such as a price.
- **`PartTabs` and `CategorySelect` (`src/features/forecast/components/question-filters.tsx`):** The part and the type of cue card, used by the question set and by the pinned question of a voice room.
- **`WorkspaceBar` (`src/components/shared/workspace-bar.tsx`):** The only bar of a full-screen page: way back, place, one action. `IconTabsList` holds the sections of such a page.
- **`ConfirmDialog` (`src/components/shared/confirm-dialog.tsx`):** Standardizes confirmation prompts over `ui/alert-dialog` (supports `variant="destructive"` and `isLoading`). Business-specific modals such as `InsufficientBalanceDialog` remain separate and sanitize `returnUrl` via `getSafeReturnPath`.

---

## 4. Admin Pages

The admin pages have their own frame and their own list; they do not borrow the screens of the learner.

- **Frame** (`src/app/[locale]/admin/_components/`): `AdminSidebar` from the `md` width, `AdminTopBar` on a phone (the menu opens under the name of the page). Both show `AdminNavLinks` (pages listed once, in `admin-nav.ts`), the bell and the account menu (Hồ sơ, Giao diện tối, Đăng xuất).
- **Bell and `/admin/notifications`:** the same `NotificationBell` and `NotificationTab` as for a learner, with the notifications the backend sends to staff: an overdue or underpaid order, scoring that keeps failing, a quarter without a published set. Each one goes to the accounts that hold the permission for it.
- **"Việc cần xem"** (`AttentionCard` on the dashboard, `useAttentionItems`): what still waits now. A line goes away when the work is done, whoever did it; a notification stays until the person reads it.
- **Icons:** one icon per area, chosen in `admin-nav.ts`. The empty state of a list uses the icon of its page in the menu.
- **`PageHeader`:** title, one sentence, the way `back` to the list, and the main action last.
- **`FilterBar` and `FilterSelect`:** search and selects of equal width above the table. A filter lives in the address, so `FilterSelect` only needs the name of its parameter. `ChoiceSelect` is the select that always has one choice: a period, an order, a set.
- **`StatsBlock`** (`src/features/analytics/components/`): a titled card for one number block, with its own loading, empty and error state. A table inside it is the same `DataTable`, without its frame.
- **Numbers that grow:** the highest column always fills the chart, and `moneyUnitOf` picks one unit for the whole chart (nghìn, triệu, tỉ đồng). A number of `StatCard` gets smaller before it would break. A chart of one quantity uses `--chart-1`.
- **Colours of a band:** `BandScore` for the number; `BAND_SCORE_FILL` (`src/constants/band-score.ts`) for a bar. The three fills are checked for colour blindness in both themes, so change them together.
- **`DataTable`:** the only table of the admin pages. The first column names the row and links to its page when there is one; the status is second to last and the actions are last. `wideOnly` leaves a column out on a phone. The table also shows the loading, empty, no match (`filterKeys`) and error states, and "Trang 1 trên 8".
- **`StatusBadge` and `ToneBadge`:** one colour per meaning: good, waiting, quiet, bad.
- **`RowLink` and `RowButton`:** the name of a row, as a link to its page, or as a button when the row opens in a dialog (a payment).
- **Detail page:** `PageHeader` with a way back, then the same `FilterBar` and `DataTable`. While it loads, or when the item is gone, `DetailState` shows instead.
- **`FormDialog`:** every add and edit form, with `FormSubmit` as its only button (the X closes it). When there is more than one way to add, the ways are `solid` tabs: one item, from the bank, from JSON.
- **`BankPickerPanel` / `BankPickerDialog`:** picks many items from the bank. What is already there is ticked and locked, and an item that cannot be used says why.
- **`ImportJsonPanel`:** checks the pasted JSON or the file against a Zod schema before it can be sent, and shows a report after it.
- **`SearchSelect`:** a select with a search field, for a list that is too long for a menu (the topic of a question).
- **A list the backend answers whole** (the permissions): filter it on the page and cut it with `paginate`, so it still reads as the same table.
- **`useConfirmAction`:** every action that changes what learners see, or that cannot be undone, asks first.
- **Wording of a result:** the backend answers in English, so the page words the result itself: `success` and `failure` in `useConfirmAction`, and `describeFailure(error, failure, byCode)` with one sentence for each error code the page knows. Never show `error.message`.

What is linked can be unlinked where it is shown: a topic, a cue card or a question leaves a forecast, a word leaves a question. Only the link goes; the bank keeps the item.

- **`PermissionGuard`:** a page the group may not open says so, and names the group, instead of moving the person away.
- **System groups:** `getGroupLabel` (`src/constants/group.ts`) gives `Admin` and `User` their Vietnamese names. Nobody changes `Admin`, and `User` gets no permission: whoever holds one is staff and leaves the learner pages.

Only content that is not a list is not a table: charts, forms, the permission checkboxes and the account page.
