# Admin Voice Management: Tasks (Frontend)

> Repository: `speprove-fe` only. Branch: `feat/admin-voice`. Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md).
> Status: **Approved** (step 3, 2026-12-17). All paths are under `speprove-fe/`. Each task has its test written with it, and a task is ticked only when its own checks pass.

---

## 1. Setup

- [x] 1.1. [FE] Create the branch `feat/admin-voice` from `main`. Nothing is committed unless the owner asks.

## 2. Structure Refactor

- [x] 2.1. [FE] Move `voice-setting-tab.tsx` and `voice-setting-tab.test.tsx` from `src/app/[locale]/account/_components/` to `src/features/voice/components/`, and update the import in `account-content.tsx` (AC26, AC27).
- [x] 2.2. [FE] Move `voice-selector.tsx` and `voice-selector.test.tsx` from `src/app/[locale]/mock-test/_components/` to `src/features/voice/components/`, and update the import in `mock-test.tsx` (AC26, AC27).
- [x] 2.3. [FE] Move the voice selection into the slice: `selectVoice` to `voice.api.ts`, `useSelectVoiceMutation` to `voice.query.ts`, `selectVoiceSchema` to a new `voice.schema.ts`, `SelectVoiceBodyType` to `voice.type.ts`. Remove them from `api-requests/account.api-request.ts`, `queries/account.query.ts`, `validations/account.schema.ts` and `types/account.type.ts`, and point `voice-setting-tab.tsx` at the new places. `src/queries/` no longer imports `src/features/voice/` (AC26, AC27).
- [x] 2.4. [FE] Run `pnpm type-check` and the tests of the moved files and of the account and mock test screens; they pass with no change to their content, only to their paths and imports (AC27).

## 3. Contract and Data Layer

- [x] 3.1. [FE] Add `VOICE_STATUS`, `VOICE_LIMITS` and `VOICE_DEFAULTS` (`as const`, equal to the backend values) to `src/features/voice/voice.constants.ts`. Add `VoiceStatus`, `AdminVoiceType`, `EngineVoiceType`, `CreateVoicePayload`, `UpdateVoicePayload` and `SetVoiceStatusPayload` to `src/features/voice/voice.type.ts` (AC22).
- [x] 3.2. [FE] Create `src/features/voice/voice.schema.ts` with the shared base, `createVoiceSchema` and `updateVoiceSchema`, and its test `voice.schema.test.ts` (every bound of name, speed with the decimals rule, pitch, and the empty `voiceCode`) (AC11, AC22, AC24).
- [x] 3.3. [FE] Add `voiceAdminApi` (`getAll`, `getEngineVoices`, `create`, `update`, `setStatus`, `setDefault`) to `src/features/voice/voice.api.ts` (AC4, AC9 to AC18).
- [x] 3.4. [FE] Add `adminAll` and `engineVoices` keys, `useAdminVoiceListQuery`, `useEngineVoicesQuery(enabled)` and the four mutations to `src/features/voice/voice.query.ts`. Each mutation refreshes in `onSettled` through a local `invalidateKeys` that returns `Promise.all`; the update removes `voiceKeys.sample(id)` on success. Add `src/features/voice/voice.query.test.tsx` (MSW): keys, request of every mutation, invalidated keys on success and on failure, sample removal (AC15, AC19, AC20, AC23, AC24).
- [x] 3.5. [FE] Create `src/features/voice/voice.util.ts` with `groupEngineVoices` (group by `locale`, keep the engine order) and `voice.util.test.ts` (AC9, AC24).

## 4. Page and Navigation

- [x] 4.1. [FE] Create `src/app/[locale]/admin/voices/page.tsx`: `PermissionGuard` with `VOICE_PERMISSION.LIST` around `VoiceListView`, like `admin/forecasts/page.tsx` (AC2).
- [x] 4.2. [FE] Remove `disabled: true` from the "Giọng đọc" item in `src/app/[locale]/admin/_components/admin-nav.ts` (AC1).

## 5. Components

- [x] 5.1. [FE] Create `src/features/voice/hooks/use-voice-actions.ts`: `pending` state, `request`, `cancel`, `confirm` for turn on, turn off and make-default, the toast on success and on failure, and the props of the `ConfirmDialog` from the table of texts in design 2.6.3. Add its test (confirm runs the right mutation, failure toasts the backend message, cancel sends nothing) (AC16, AC18, AC19, AC24).
- [x] 5.2. [FE] Create `src/features/voice/components/admin/voice-columns.tsx` (`useVoiceColumns`): the ten columns of design 2.6.2, `AudioPlayer` with `useVoiceSample` and `aria-label`, and the `RowActions` items with the hidden rules of AC17 (AC3, AC4, AC7, AC8, AC17).
- [x] 5.3. [FE] Query the shadcn registry for the combobox pattern (AGENTS.md), then create `src/features/voice/components/admin/engine-voice-combobox.tsx` from `Popover` and `Command`: groups by accent, search by name, code or accent, and the loading, error and empty states (AC9, AC10, AC21).
- [x] 5.4. [FE] Create `src/features/voice/components/admin/voice-form-dialog.tsx` for add and edit: defaults from `VOICE_DEFAULTS`, name prefilled from the engine name, read-only code, gender and accent in edit, only the dirty fields sent, save disabled until dirty, re-render notice, close blocked while pending, engine query enabled only when the dialog is open for add. Add `voice-form-dialog.test.tsx` (AC9 to AC15, AC24).
- [x] 5.5. [FE] Create `src/features/voice/components/admin/voice-list-view.tsx`: `PageHeader`, the filter bar with the permission-gated "Thêm giọng" button in its `actions`, `DataTable` (loading and empty from the table), the error card with retry, `VoiceFormDialog` and one `ConfirmDialog` driven by `use-voice-actions`. Add `voice-list-view.test.tsx` (loading, error and retry, empty, rows, permissions, hidden items, each confirm, sample for an off voice) (AC3 to AC8, AC16 to AC19, AC24).
- [x] 5.6. [FE] Send the filters to the backend (backend spec `voice-list-filter`, done on `feat/voice-list-filter`): `AdminVoiceListQuery` type in `voice.type.ts`, `voiceAdminApi.getAll(query)`, the `adminList(query)` key under `adminAll`, and `useAdminVoiceListQuery(query)` with `placeholderData: keepPreviousData`. Update `voice.query.test.tsx` (the query is sent, the key carries it, a mutation invalidates every search) (AC5, AC24).
- [x] 5.7. [FE] Add the `FilterBar` (search) and the accent and gender `Select`s to `voice-list-view.tsx`, state in the URL through `useQueryParams`, unknown values ignored, and the two empty texts. Update `voice-list-view.test.tsx` (the three parameters reach the request, "all" removes one, an unknown value is ignored, the empty text per case, rows stay while loading) (AC5, AC5a, AC24).
- [x] 5.8. [FE] Restyle the voice rows of `voice-setting-tab.tsx` on one line with the card style of the forecast cards and the payment method; the tab's tests are unchanged and pass (AC28).

## 6. Docs

- [x] 6.1. [FE] Check `docs/` (the index `docs/layout-and-index.md` and the pages that list the admin screens or the voice slice) and update what the new code makes out of date, in the same branch (`docs/docs-update-guidelines.md`).
- [x] 6.2. [FE] Mark `requirements.md`, `design.md` and this file as **Approved** or **Done** as the owner approves each step.

## 7. Verification

- [x] 7.1. [FE] Run `pnpm format:check` and `pnpm type-check`; fix every finding in the new files (AC25).
- [x] 7.2. [FE] Run `pnpm lint` with no new warning, and check that the new source and tests carry no code comments (AC25).
- [x] 7.3. [FE] Run `pnpm test:coverage`: all tests pass, new code at least 80% coverage, duplication at most 3% (AC24).
- [x] 7.4. [FE] Run `pnpm build` (a new route and a nav change) (AC25).
- [ ] 7.5. [FE] Manual check in `pnpm dev` with an admin account, against the acceptance criteria: nav and guard (AC1 to AC3), table and states (AC4 to AC7), sample of an on and an off voice (AC8), add with the combobox (AC9 to AC12), edit (AC13 to AC15), turn on, turn off and make-default with their confirms (AC16 to AC19), and the learner voice list after a change (AC20).
- [ ] 7.6. [FE] Visual check at a narrow and a wide width, in light and dark mode, for the ten-column table, the combobox and the dialogs (design 5.2).
- [ ] 7.7. [FE] Final summary: what was done, mapped to AC1 to AC25, and anything left over.
