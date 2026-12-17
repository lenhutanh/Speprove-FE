# Admin Voice Management: Design (Frontend)

> Repository: `speprove-fe` only. Branch: `feat/admin-voice`. Requirements: [requirements.md](./requirements.md).
> Status: **Approved** (step 2, 2026-12-17). The only backend change is the list filter of `speprove-be/docs/specs/voice-list-filter/`.

---

## 1. Overview

1.1. The page is one table with dialogs. The voice slice `src/features/voice/` gets its admin part: constants, types, schema, request, query hooks and `components/admin/`. A thin page under `src/app/[locale]/admin/voices/` mounts it behind `PermissionGuard`.

1.2. The table is the shared `DataTable`, which has no consumer yet. The list is not paginated, so `meta` is not passed and `AppPagination` renders nothing (it returns `null` for one page). The filters are sent to the backend (backend spec `voice-list-filter`), so the page uses the shared `FilterBar` (search box) and two `Select`s, with their state in the URL through `useQueryParams` (AC4, AC5).

1.3. Every action that changes data goes through a dialog. Add and edit use one form dialog; turn on, turn off and make-default use the shared `ConfirmDialog` (AC16, AC18). The three confirmed actions share one small hook, so the list view stays short.

1.4. Alternatives considered:

- **A detail page per voice.** Rejected: a voice has three editable fields (requirements 5.2).
- **A `Select` for the engine voice.** Rejected: the engine offers many voices (AC9). A combobox from `Popover` and `Command` can search and group them.
- **A new shared `FormCombobox` in `components/form/`.** Rejected for now: only this dialog needs it. It is a local component and moves to `components/form/` when a second screen needs it (AC21).
- **Optimistic updates for status and default.** Rejected: the backend can refuse (default voice, off voice), and the list is small, so refetching after each request is simple and always correct.

## 2. Changes by File

All paths are under `speprove-fe/src/`. No file outside the voice slice changes except the three marked "shared".

### 2.1. Contract (AC11, AC22)

| File                                | Change                                                                                                                                                                                                                                                                                                                                                 |
| :---------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `features/voice/voice.constants.ts` | Add `VOICE_STATUS` (`ACTIVE`, `INACTIVE`), `VOICE_LIMITS` (`NAME_MIN` 1, `NAME_MAX` 50, `SPEED_MIN` 0.5, `SPEED_MAX` 2, `SPEED_DECIMALS` 2, `PITCH_MIN` -20, `PITCH_MAX` 20) and `VOICE_DEFAULTS` (`SPEED` 1, `PITCH` 0), all `as const`, equal to the backend values                                                                                  |
| `features/voice/voice.type.ts`      | `VoiceStatus` derived from `VOICE_STATUS`; `AdminVoiceType` (`VoiceType` plus `status`, `speed`, `pitch`, `createdAt`, `updatedAt`); `EngineVoiceType` (`voiceCode`, `name`, `gender`, `locale`, `localeName`, `inCatalog`); `AdminVoiceListQuery` (`search`, `locale`, `gender`); `CreateVoicePayload`, `UpdateVoicePayload`, `SetVoiceStatusPayload` |
| `features/voice/voice.schema.ts`    | `createVoiceSchema` and `updateVoiceSchema` (2.2); the create form value type derived from the schema                                                                                                                                                                                                                                                  |
| `features/voice/voice.api.ts`       | Add `voiceAdminApi` next to the existing default export (2.3)                                                                                                                                                                                                                                                                                          |
| `features/voice/voice.query.ts`     | Admin keys and hooks (2.4)                                                                                                                                                                                                                                                                                                                             |

### 2.2. Schema, `voice.schema.ts` (AC11, AC14, AC22)

2.2.1. One shared base holds the three sound fields, so create and edit cannot drift:

- `name`: string, trimmed, 1 to 50 characters, with a Vietnamese message for each bound.
- `speed`: number, 0.5 to 2, at most 2 decimals (`Math.abs(value * 100 - Math.round(value * 100)) < 1e-9`, because `1.1 * 100` is not an integer in floating point).
- `pitch`: integer, -20 to 20.

2.2.2. `createVoiceSchema` is the base plus `voiceCode`: a non-empty string with the message "Vui lòng chọn giọng". The pattern of the code is not checked: the value always comes from the engine list (requirements 5.4), and the backend checks it again.

2.2.3. `updateVoiceSchema` is the base without `voiceCode`; `createVoiceSchema` extends it. The form dialog always validates with `createVoiceSchema`: in edit mode `voiceCode` is filled with the voice's own code, so the same resolver and form type serve both modes with no cast. "At least one field changed" is not a schema rule: the dialog disables the save button until the form is dirty (2.6.4).

2.2.4. A number input that is emptied gives `''` in `FormInput`, so the number rules carry the message "Vui lòng nhập ...".

### 2.3. Request, `voice.api.ts` (AC4, AC9, AC12, AC14, AC16, AC18)

| Method                | Request                                                                                                 |
| :-------------------- | :------------------------------------------------------------------------------------------------------ |
| `getAll(query?)`      | `GET /v1/voice/all`, with `search`, `locale` and `gender` as the query (`apiClient` drops empty values) |
| `getEngineVoices()`   | `GET /v1/voice/engine-voices`                                                                           |
| `create(body)`        | `POST /v1/voice`                                                                                        |
| `update(id, body)`    | `PUT /v1/voice/:id`                                                                                     |
| `setStatus(id, body)` | `PUT /v1/voice/:id/status`                                                                              |
| `setDefault(id)`      | `PUT /v1/voice/:id/default`                                                                             |

All return `ApiResponse<...>` through `apiClient` with `pathParams`, as `forecastAdminApi` does. `setDefault` sends no body.

### 2.4. Queries, `voice.query.ts` (AC19, AC20, AC15, AC23)

2.4.1. Keys added to `voiceKeys`: `adminAll()` = `['voice', 'admin', 'all']` (the prefix every mutation invalidates), `adminList(query)` = `[...adminAll(), query]` (the key of one search) and `engineVoices()` = `['voice', 'admin', 'engine']`. The existing `voiceKeys.all` is not used to invalidate, because it would also drop the sample cache of every voice.

2.4.2. Queries: `useAdminVoiceListQuery(query)`, with `placeholderData: keepPreviousData` so the rows stay while a new search loads (AC5), and `useEngineVoicesQuery(enabled)`. The engine query is enabled only while the add dialog is open (AC9).

2.4.3. Mutations, each with a local `invalidateKeys` that returns `Promise.all(...)`, as in `forecast.queries.ts` (AC23). The refresh runs in `onSettled`, so a failed request also reloads the list (AC19):

| Mutation                     | Invalidated keys              | Other                                            |
| :--------------------------- | :---------------------------- | :----------------------------------------------- |
| `useCreateVoiceMutation`     | `adminAll`, `engineVoices`    | A new voice is off, so learner keys stay         |
| `useUpdateVoiceMutation`     | `adminAll`, `list`            | On success, remove `voiceKeys.sample(id)` (AC15) |
| `useSetVoiceStatusMutation`  | `adminAll`, `list`, `default` | Turning on the first voice can set the default   |
| `useSetDefaultVoiceMutation` | `adminAll`, `list`, `default` |                                                  |

2.4.4. `list` and `default` are the learner keys (`voiceKeys.list()`, `voiceKeys.default()`), so the account voice settings and the mock test setup do not keep an old list (AC20). The stored default voice id in the app preference is not refreshed here (content-voice requirements 5.4 leaves it out).

### 2.5. Page and Navigation (AC1, AC2)

| File                                                   | Change                                                                                                     |
| :----------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `app/[locale]/admin/voices/page.tsx` (new)             | `PermissionGuard` with `VOICE_PERMISSION.LIST` around `<VoiceListView />`, like `admin/forecasts/page.tsx` |
| `app/[locale]/admin/_components/admin-nav.ts` (shared) | Remove `disabled: true` from the "Giọng đọc" item                                                          |

`route.adminVoices` and the permission constants already exist. `proxy.ts` already guards every `/admin` path for login (`privatePaths` holds `route.admin`), so it does not change.

### 2.6. Components, `features/voice/components/admin/`

2.6.1. **`voice-list-view.tsx`** (AC3, AC4, AC5, AC6, AC8):

- `PageHeader` with the title and the description only.
- `FilterBar` under the header: the shared search box (`search`, `FilterBar` writes it to the URL after 500 ms) and two `Select`s, the accent (the locales of `voice.accents` in the messages, labelled by `useAccentLabel`) and the gender (`VOICE_GENDER`, labelled by `voice.gender.*`), each with an "all" option that removes the parameter. The `actions` slot of the `FilterBar` holds a `HasPermission` (`VOICE:CREATE`) "Thêm giọng" button that opens the form dialog, on the same row as the search and the filters, as in the forecast list. The page reads `search`, `locale` and `gender` from `useQueryParams`, ignores a `locale` or `gender` it does not know, and passes them to `useAdminVoiceListQuery`. When the answer is empty it shows "Không có giọng phù hợp" if a parameter is set and "Chưa có giọng đọc nào" otherwise (AC5, AC5a).
- `isError` shows the card used by `voice-setting-tab.tsx` (destructive message and a retry button, same `voice.load_error` and `voice.retry` messages) instead of the table. Loading and empty states come from `DataTable` (`isLoading`, `emptyTitle`, `emptyDescription`).
- State: `formTarget` (`null`, `'create'` or an `AdminVoiceType` to edit). The confirm state comes from the hook of 2.6.3.
- Renders `DataTable`, `VoiceFormDialog` and one `ConfirmDialog`.

2.6.2. **`voice-columns.tsx`**: a hook `useVoiceColumns({ onEdit, onAction })` (`onAction(action, voice)` with a `VOICE_ACTION` of 2.6.3) returning `DataTableColumn<AdminVoiceType>[]`. It has logic of its own (accent label, gender label, sample resolver, action gating), so it is a separate file and not an inline array.

| Column     | Content                                                                                                                                                                                        |
| :--------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #          | row number, from 1                                                                                                                                                                             |
| Tên giọng  | name; a `Badge` "Mặc định" when `isDefault`                                                                                                                                                    |
| Mã giọng   | `voiceCode`, muted                                                                                                                                                                             |
| Giới tính  | `t('gender.<value>')` (existing messages)                                                                                                                                                      |
| Giọng vùng | accent through `useAccentLabel` (existing hook)                                                                                                                                                |
| Tốc độ     | `speed`                                                                                                                                                                                        |
| Cao độ     | `pitch`                                                                                                                                                                                        |
| Trạng thái | `StatusBadge` with `ACTIVE` / `INACTIVE` (labels "Hoạt động" / "Đã tắt" already exist in `StatusBadge`)                                                                                        |
| Nghe thử   | `AudioPlayer` (`variant='minimal'`, `iconVariant='volume'`, `resolveUrl={() => resolveSample(voice.id)}`), the same call as `voice-setting-tab.tsx`, with `aria-label`; for every status (AC8) |
| Thao tác   | `RowActions`                                                                                                                                                                                   |

`RowActions` items, all inside the `...` menu (permission `VOICE:UPDATE` on each, so the menu hides when the admin lacks it, AC3):

| Item         | Icon                 | Rule (AC17)                                    |
| :----------- | :------------------- | :--------------------------------------------- |
| Chỉnh sửa    | `Pencil`             | always                                         |
| Bật / Tắt    | `Power` / `PowerOff` | label by status; `hidden` while `isDefault`    |
| Đặt mặc định | `Star`               | `hidden` while `isDefault` or while `INACTIVE` |

The menu lists only the actions that can work, so no reason text is needed and the shared `RowActions` stays unchanged. The row itself says why: the default voice has the "Mặc định" badge and an off voice has the "Đã tắt" badge.

2.6.3. **`hooks/use-voice-actions.ts`** (AC16, AC18, AC19): owns the three confirmed actions.

- `VOICE_ACTION` (`ENABLE`, `DISABLE`, `MAKE_DEFAULT`, an `as const` object) names the three actions; the hook keeps the pending `{ action, voice }` in state.
- The hook returns `{ request, confirmProps }`. `request(action, voice)` opens the confirm. Confirming runs the mutation, shows `toast.success(res.message || title)` on success and `toast.error(error.message)` on failure (the pattern of `forecast-detail-view.tsx`), then closes; cancelling closes it.
- `confirmProps` is the `ConfirmDialog` props (title, description with the voice name in the medium-weight span as in the forecast delete dialog, `confirmLabel`, `isLoading`, `variant`), built from a small table of texts per action:

| Action   | Title              | Description                                                                    | Confirm label | Variant       |
| :------- | :----------------- | :----------------------------------------------------------------------------- | :------------ | :------------ |
| Turn on  | Bật giọng đọc      | Learners will be able to choose `<name>`                                       | Bật           | `default`     |
| Turn off | Tắt giọng đọc      | Learners can no longer choose `<name>`                                         | Tắt           | `destructive` |
| Default  | Đặt giọng mặc định | `<name>` replaces the current default for learners who have not chosen a voice | Đặt mặc định  | `default`     |

(The shown texts are in Vietnamese in the code, as in the other admin screens; the table shows the meaning.)

2.6.4. **`voice-form-dialog.tsx`** (AC9 to AC15): `Dialog`, `Form` (RHF with `zodResolver`) and `FormInput`, the same structure as `forecast-form-dialog.tsx`. Props: `open`, `onOpenChange`, `voice?` (present means edit).

- **Create:** `useForm` values `{ voiceCode: '', name: '', speed: 1, pitch: 0 }` (from `VOICE_DEFAULTS`). Fields: the engine combobox (2.6.5), name, speed, pitch (`type='number'`, `step` 0.1 and 1, with the allowed range in the helper text). Choosing an engine voice sets `voiceCode` and sets `name` to the engine name (AC10); the admin can change it. Submit sends `{ voiceCode, name, speed, pitch }`. Success: `toast.success` saying the voice is off until turned on (AC12).
- **Edit:** values from `voice`. The voice code, the gender and the accent show as read-only text above the fields (AC13). Submit sends only the changed fields, taken from `form.formState.dirtyFields` (AC14); the save button is disabled while `!form.formState.isDirty`. A muted line under speed and pitch ("Giọng mẫu sẽ được tạo lại, có thể mất vài giây") shows only when one of those two is dirty.
- **Closing:** `handleOpenChange` ignores a close request while the mutation is pending, and resets the form on close (AC12).
- **Errors:** `Form` shows `ApiError.message` as a toast and keeps the dialog open when the error has no field key, which is the case for `NAME_TAKEN`, `NAME_REQUIRED`, `CODE_TAKEN` and `NOT_OFFERED` (AC12).
- `useEngineVoicesQuery` is enabled by `open && !voice`, so edit never loads it.

2.6.5. **`engine-voice-combobox.tsx`** (AC9, AC10): local field built from `Popover`, `Command`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup` and `CommandItem`, wired with RHF `Controller` and the field markup of `FormSelect` (`Field`, `FieldLabel`, `FieldError`). Before writing it, the shadcn registry is queried (AGENTS.md) and its combobox example is followed.

- Props: `control`, `name`, `voices` (already filtered to `inCatalog: false`), `isLoading`, `isError`, `onSelect(voice)`.
- Groups by `locale`, with the group heading from `useAccentLabel`. Each item shows the name and the gender label; its `value` for the search is `"<name> <voiceCode> <accent>"`, so typing any of them finds it.
- States: loading (a `Skeleton` in the trigger), error (a short message, and the dialog disables the save button), empty (`CommandEmpty`, and a line "Tất cả giọng của engine đã có trong catalog" when the filtered list is empty).
- The grouping is a pure function `groupEngineVoices(voices)` in `voice.util.ts`, with a test.

2.6.6. **Search and filters** (AC5, AC5a): `hooks/use-voice-filters.ts` reads `search`, `locale` and `gender` from `useQueryParams`, keeps only a `locale` found in `voice.accents` and a `gender` found in `VOICE_GENDER`, and returns `{ query, hasFilter, accents, setFilter }`; `setFilter` writes one parameter (`ALL_FILTER` removes it) with `replace: true`. `components/admin/voice-filter-bar.tsx` renders the shared `FilterBar` with the two `Select`s and the `actions` slot. The list view calls the hook once and passes the result to the bar and to `useAdminVoiceListQuery`.

### 2.7. Structure Refactor (AC26, AC27)

2.7.1. Voice-only code that is still outside the slice (found by searching the source for `voice`) moves in, with no change of code:

| From                                                                  | To                                                                                                    |
| :-------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| `app/[locale]/account/_components/voice-setting-tab.tsx` and its test | `features/voice/components/voice-setting-tab.tsx` and test                                            |
| `app/[locale]/mock-test/_components/voice-selector.tsx` and its test  | `features/voice/components/voice-selector.tsx` and test                                               |
| `api-requests/account.api-request.ts` `selectVoice`                   | `features/voice/voice.api.ts` `voiceApiRequest.selectVoice` (same URL `PUT /v1/account/select-voice`) |
| `queries/account.query.ts` `useSelectVoiceMutation`                   | `features/voice/voice.query.ts`                                                                       |
| `validations/account.schema.ts` `selectVoiceSchema`                   | `features/voice/voice.schema.ts`                                                                      |
| `types/account.type.ts` `SelectVoiceBodyType`                         | `features/voice/voice.type.ts`                                                                        |

2.7.2. Importers change their import path only: `account-content.tsx` (voice settings tab) and `mock-test.tsx` (voice selector). The voice settings tab and the mock test keep their pages, as billing and notification tabs do (`account-content.tsx` already imports `features/billing/...` and `features/notification/...`).

2.7.3. After the move `queries/account.query.ts` no longer imports `voiceKeys`, so a shared layer stops importing a feature. The account barrel files lose the removed names.

2.7.4. Left where they are, because several features share them or they are not the voice catalog: `result-score-card.tsx`, `mock-test.tsx`, `mock-test-result.tsx` (mock test screens), `store/use-app-preference-store.ts` (`voiceId`), `src/testing/fixtures/voice.ts` and `src/testing/handlers/voice.ts` (test infrastructure used by several test files), `voice-room*` (another domain), and the `voice` namespace of `messages/vi.json` (one file for the whole app).

2.7.5. One look change at the owner's request (AC28): `voice-setting-tab.tsx` lays each voice out as one flex row, `Field` with the classes of `payment-method.tsx` (radio card) and `forecast-card.tsx` (hover). The behaviour and the tests of the tab do not change. No shared component exists for a selectable row, and `payment-method.tsx` writes its own, so the row stays local to the tab.

### 2.8. Tests (AC24)

Next to each file, in the style of the forecast tests (MSW `server` for queries, `vi.mock` of the query hooks for views):

| Test                                          | Covers                                                                                                                                                                                                                                                         |
| :-------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `voice.schema.test.ts`                        | Every bound of name, speed (including `1.005`, `0.49`, `2.01`) and pitch (`-21`, `21`, `0.5`); empty `voiceCode` (AC11)                                                                                                                                        |
| `voice.query.test.tsx`                        | Keys; every mutation sends the right request; the invalidated keys of 2.4.3, including on failure; the sample removal (AC15, AC19, AC20)                                                                                                                       |
| `hooks/use-voice-actions.test.tsx`            | Each action opens its confirm, runs the right request, toasts the result, and cancel closes                                                                                                                                                                    |
| `voice.util.test.ts`                          | `groupEngineVoices` order and grouping                                                                                                                                                                                                                         |
| `components/admin/voice-list-view.test.tsx`   | Loading, error with retry, empty, rows; hidden controls per permission; hidden items for the default and for an off voice; each confirm opens, cancels and confirms with the right request; sample resolver called for an off voice (AC3 to AC8, AC16 to AC19) |
| `components/admin/voice-form-dialog.test.tsx` | Create: only not-in-catalog voices, name prefill, validation, submit body, backend error keeps the dialog open, pending blocks close. Edit: read-only fields, only changed fields sent, disabled save until dirty, re-render notice (AC9 to AC14)              |

The existing `voice-setting-tab` tests are not touched.

## 3. Data Flow

3.1. **Open the page:** `PermissionGuard` → `useAdminVoiceListQuery` → `GET /v1/voice/all` → `DataTable`.

3.2. **Add:** "Thêm giọng" → dialog opens → `useEngineVoicesQuery` → combobox shows voices with `inCatalog: false` → choose one → `voiceCode` and `name` set → Save → `POST /v1/voice` → success: `adminAll` and `engineVoices` refetch, the dialog closes, a toast says the voice is off.

3.3. **Edit:** row menu "Chỉnh sửa" → dialog with the voice → Save sends the dirty fields → `PUT /v1/voice/:id` → `adminAll` and `list` refetch, `sample/:id` is removed.

3.4. **Turn on / off or make default:** row menu → `ConfirmDialog` → confirm → `PUT /v1/voice/:id/status` or `/default` → the learner and admin keys of 2.4.3 refetch → toast.

3.5. **Play:** `AudioPlayer.resolveUrl` → `useVoiceSample` → `GET /v1/voice/:id/sample-audio` (cached 5 minutes per voice).

## 4. Error Handling and Edge Cases

| Case                                                 | Behaviour                                                                                                                       |
| :--------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ |
| List request fails                                   | Error card with retry (AC6)                                                                                                     |
| Engine voices request fails                          | The combobox shows the error, the save button is disabled (AC9)                                                                 |
| Another admin added the same voice first             | `CODE_TAKEN` toast, dialog stays; `engineVoices` refetches, so the voice leaves the combobox                                    |
| Engine name is longer than 50 characters or empty    | The name field is prefilled and fails validation; the admin types a name (`NAME_REQUIRED` is not reached)                       |
| Name used by another voice                           | `NAME_TAKEN` toast, dialog stays                                                                                                |
| Turn off the default voice                           | The item is hidden; if the list was stale, the backend `DEFAULT_CANNOT_TURN_OFF` shows as a toast and the list refetches (AC19) |
| Make an off voice the default                        | Item hidden; stale case handled the same way (`DEFAULT_MUST_BE_ACTIVE`)                                                         |
| Turn on the first voice of an empty catalog          | Backend makes it the default; `default` and `list` refetch, so the badge shows                                                  |
| Add or edit takes several seconds (sample rendering) | Save button shows a spinner and is disabled; the dialog cannot be closed (AC12)                                                 |
| Admin without `VOICE:UPDATE` or `VOICE:CREATE`       | Controls are hidden (`HasPermission`, `RowActions` permission); the backend still enforces it                                   |
| Sample request fails                                 | The existing `voice.sample_error` toast; pressing play again retries                                                            |

## 5. Risks

5.1. **`DataTable` and `RowActions` have no consumer yet.** The design relies on their props as read from the code (`columns`, `data`, `isLoading`, `emptyTitle`, `items`). Their own behaviour (row key, empty state, hidden menu when no item is visible) is covered by the list view test, not assumed.

5.2. **Ten columns on a small screen.** `Table` has its own horizontal scroll container. It is checked by hand at a narrow width, in light and dark mode (UI verification workflow).

5.3. **The sample is cached 5 minutes per voice** (content-voice). After an edit of speed or pitch, only this admin's cache is dropped (AC15); a learner can hear the old sample for up to 5 minutes.

5.4. **Release.** The list filter needs the backend branch `feat/voice-list-filter`. Without it the backend ignores `search`, `locale` and `gender`, and the page lists every voice unfiltered, so the backend ships first or together.
