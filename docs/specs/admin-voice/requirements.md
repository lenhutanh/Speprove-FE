# Admin Voice Management: Requirements (Frontend)

> Repository: `speprove-fe` only. Branch: `feat/admin-voice`.
> Builds on the backend `speprove-be/src/modules/content/voice` and on its filter spec `speprove-be/docs/specs/voice-list-filter/` (branch `feat/voice-list-filter`; no other backend change), on `feat/admin-base` (`AdminShell`, `PermissionGuard`, `PageHeader`, `StatusBadge`, `RowActions`, `HasPermission`, `ConfirmDialog`, `DataTable`) and on the voice data layer of `docs/specs/content-voice/`.
> Status: **Approved** (step 1, 2026-12-17).

---

## 1. Goal

Give authorized admins a screen at `/admin/voices` to manage the voice catalog: see every voice, add a voice offered by the text-to-speech engine, edit its name, speed and pitch, turn it on or off, choose the default voice, and listen to its sample. Everything happens on one page with dialogs; there is no detail page.

## 2. Context

### 2.1. Backend Contract (`speprove-be`, already built)

2.1.1. `GET /v1/voice/all` (`VOICE:LIST`): every voice of the catalog, active or not. Not paginated (`pagination: 'none'`, cap 100), sorted by `name` ascending. It takes the optional query `search` (text in `name` or `voiceCode`, ignoring case), `locale` (an accent, such as `en-US`) and `gender` (`FEMALE` or `MALE`), combined with AND (backend spec `voice-list-filter`). Fields: `id`, `name`, `voiceCode`, `gender` (`'FEMALE' | 'MALE'`), `locale`, `isDefault`, `status` (`'ACTIVE' | 'INACTIVE'`), `speed`, `pitch`, `createdAt`, `updatedAt`.

2.1.2. `GET /v1/voice/engine-voices` (`VOICE:LIST`): English voices offered by the engine, sorted by locale then name. Fields: `voiceCode`, `name`, `gender`, `locale`, `localeName`, `inCatalog`.

2.1.3. `POST /v1/voice` (`VOICE:CREATE`): body `{ voiceCode, name?, speed?, pitch? }`.

- The voice must be offered by the engine (`NOT_OFFERED` otherwise) and not already in the catalog (`CODE_TAKEN`).
- `name` falls back to the engine name. When the engine name is not a valid name, the backend answers `NAME_REQUIRED`. A name used by another voice, ignoring case, gives `NAME_TAKEN`.
- `speed` defaults to 1 and `pitch` to 0.
- The new voice is created **`INACTIVE`** and not default. The backend renders its sample before saving, so the request can be slow.

2.1.4. `PUT /v1/voice/:id` (`VOICE:UPDATE`): body with at least one of `name`, `speed`, `pitch`. `voiceCode`, gender and locale cannot change.

2.1.5. `PUT /v1/voice/:id/status` (`VOICE:UPDATE`): body `{ status }`.

- Turning off the default voice is refused (`DEFAULT_CANNOT_TURN_OFF`).
- Turning on a voice when the catalog has no default makes it the default.

2.1.6. `PUT /v1/voice/:id/default` (`VOICE:UPDATE`): only an active voice can become the default (`DEFAULT_MUST_BE_ACTIVE`). The previous default is cleared.

2.1.7. `GET /v1/voice/:id/sample-audio` (public): sample of any voice, active or not.

2.1.8. Limits (`VOICE_LIMITS`): name 1 to 50 characters, speed 0.5 to 2 with at most 2 decimals, pitch an integer from -20 to 20.

### 2.2. Frontend Today

2.2.1. `src/features/voice/` has the learner side only: `voice.api.ts` (`getDefault`, `getList`, `getSampleAudio`), `voice.query.ts`, `voice.type.ts`, `voice.constants.ts` (`VOICE_GENDER`, `VOICE_PERMISSION`), `hooks/use-voice-sample.ts`, `hooks/use-accent-label.ts`, `components/voice-sync.tsx`. It has no admin API, no schema, no admin type.

2.2.2. `route.adminVoices` (`/admin/voices`) exists. The "Giọng đọc" item of `ADMIN_NAV_GROUPS` exists with `disabled: true`. There is no page.

2.2.3. `DataTable` (`components/shared/data-table.tsx`) and `RowActions` exist and have no consumer yet. `Form` maps backend errors to a field only when the error carries a field key; any other backend error (such as `NAME_TAKEN`) is shown as a toast.

## 3. User Stories

3.1. As an **admin with `VOICE:LIST`**, I want to see every voice with its status, speed, pitch and default mark so I know what learners can choose.

3.2. As an **admin with `VOICE:CREATE`**, I want to add a voice offered by the engine, with a name, speed and pitch of my choice, so the catalog can offer more accents.

3.3. As an **admin with `VOICE:UPDATE`**, I want to edit a voice, turn it on or off and choose the default voice so I control what learners hear.

3.4. As an **admin**, I want to play the sample of any voice, including a voice that is off, so I can judge it before turning it on.

## 4. Acceptance Criteria

### 4.1. Access

- **AC1.** WHEN the "Giọng đọc" nav item is shown THEN it is enabled (no `disabled`) and links to `/admin/voices`.
- **AC2.** WHEN a user without `VOICE:LIST` opens `/admin/voices` THEN `PermissionGuard` redirects them as it does for the other admin pages.
- **AC3.** WHEN the user lacks `VOICE:CREATE` THEN the add button is hidden. WHEN the user lacks `VOICE:UPDATE` THEN the edit, status and default actions are hidden. A play button needs no permission.

### 4.2. List

- **AC4.** WHEN the page opens THEN a `PageHeader`, a `FilterBar` (the search box, the accent and gender filters and, on the right of the same row, the add button) and a `DataTable` show every voice of `GET /v1/voice/all`, with the columns number (`#`), name, voice code, gender, accent, speed, pitch, status and an actions column. The default voice carries a visible "Mặc định" mark.
- **AC5.** WHEN the admin types in the search box, or picks an accent or a gender THEN the page asks the backend with `search`, `locale` and `gender` and shows the answer; the three combine, and "all" for an accent or a gender removes that filter. They live in the URL (`search`, `locale`, `gender`), so a reload or a shared link keeps them, and a value that is not a known accent or gender is ignored. While the new answer loads, the previous rows stay on screen.
- **AC5a.** WHEN the answer is empty THEN the table says that no voice matches when a search or filter is active, and that the catalog is empty otherwise.
- **AC6.** WHEN the list is loading THEN the table shows its skeleton rows. WHEN the list cannot be loaded THEN the page shows an error with a retry, like the other admin pages.
- **AC7.** The accent shows through the existing `use-accent-label` hook; the gender shows the same Vietnamese labels as the learner voice settings.

### 4.3. Sample

- **AC8.** WHEN the admin presses play on a row THEN the sample of that voice is requested at that moment and plays, whatever its status (`useVoiceSample`, `AudioPlayer`). A failure shows the existing sample error message.

### 4.4. Add

- **AC9.** WHEN the admin opens the add dialog THEN the engine voices are requested (only then, not when the page opens) and a searchable combobox lists only the voices with `inCatalog: false`, grouped by accent, each as name and gender. The engine can offer many voices while the catalog stays small, so the admin finds a voice by typing part of its name, code or accent. WHEN the engine voices cannot be loaded THEN the dialog shows an error and disables saving. WHEN every engine voice is already in the catalog THEN the dialog says so.
- **AC10.** WHEN the admin picks an engine voice THEN the name field is filled with the engine name and can be changed. The voice code is never typed by hand.
- **AC11.** WHEN the admin saves THEN the form is validated with the same bounds as the backend (name 1 to 50 characters after trim, speed 0.5 to 2 with at most 2 decimals, pitch an integer from -20 to 20); speed and pitch default to 1 and 0. A valid form sends `POST /v1/voice`.
- **AC12.** WHEN the voice is created THEN the dialog closes, the list shows the new voice as off (`INACTIVE`) and a success message tells the admin that the voice is off until turned on. WHEN the backend refuses (`NAME_TAKEN`, `NAME_REQUIRED`, `CODE_TAKEN`, `NOT_OFFERED`) THEN the dialog stays open and shows the backend message. WHILE the request runs THEN the save button is disabled with a spinner and the dialog cannot be closed by mistake.

### 4.5. Edit

- **AC13.** WHEN the admin chooses edit on a row THEN a dialog opens with the name, speed and pitch of the voice filled in, and the voice code, gender and accent shown as read-only text.
- **AC14.** WHEN the admin saves THEN only the fields that changed are sent, and the save button is disabled until something changed. WHEN speed or pitch changed THEN the dialog tells the admin that the sample is rendered again, so saving can take a moment. Errors follow AC12.
- **AC15.** WHEN a voice is edited THEN the cached sample of that voice is dropped, so the next play uses the new speed and pitch.

### 4.6. Status and Default

- **AC16.** WHEN a voice is off THEN the status action reads "Bật". WHEN a voice is on THEN it reads "Tắt". Either one asks for confirmation (`ConfirmDialog`) before the request: turning on says that learners can pick the voice, turning off says that learners can no longer pick it.
- **AC17.** All row actions sit in the `RowActions` menu, with short labels. WHEN a voice is the default THEN its turn-off and make-default actions are hidden. WHEN a voice is off THEN its make-default action is hidden. So the menu lists only the actions that can work.
- **AC18.** WHEN the admin chooses make-default THEN a `ConfirmDialog` says that the voice replaces the current default for learners who have not chosen a voice. WHEN the admin confirms THEN the voice becomes the default after a request, and the list shows the mark on the new voice only.
- **AC19.** WHEN any of these requests succeeds THEN the list is refreshed and a success message is shown. WHEN it fails THEN the backend message is shown and the list is refreshed, because the state may have changed in another session.
- **AC20.** WHEN the catalog changes THEN the learner voice list and the default voice are refreshed too, so `/account` and the mock test setup do not keep an old list.

### 4.7. Quality

- **AC21.** The page follows the style of the existing admin pages and reuses the shared components. It adds no new shared component and no new dependency. The combobox of AC9 is built from the existing `Popover` and `Command` primitives as a local field of the add dialog; it moves to `components/form/` only when a second screen needs it. A component or hook is created only when it has logic of its own, not for a few lines of markup.
- **AC22.** The constants (`VOICE_STATUS`, `VOICE_LIMITS`, `VOICE_DEFAULTS`) are `as const` objects with a derived type, equal to the backend values. The Zod schema and the form use the same limits, with a minimum and a maximum on every field.
- **AC23.** The new mutations return their invalidations (no floating promise).
- **AC24.** Each behaviour of AC4 to AC20 (and AC5a) has a test next to its file (schema, query, list view, form dialog). New code has at least 80% coverage, duplication stays at most 3% and reliability stays A.
- **AC25.** `pnpm format:check`, `pnpm type-check`, `pnpm lint`, `pnpm test:coverage` and `pnpm build` pass. The source and the tests carry no code comments.

### 4.8. Structure

- **AC26.** WHEN code belongs to the voice feature only THEN it lives in `src/features/voice/`, and a folder outside it holds only what several features share. So the voice settings tab, the voice selector of the mock test and the voice selection request, mutation, type and schema move into `src/features/voice/`. The pages that used them import them from there.
- **AC27.** WHEN the move is done THEN no behaviour changes: the moved files keep their code and their tests, and only paths and imports change. `src/queries/` no longer imports from `src/features/voice/`.
- **AC28.** WHEN a learner opens the voice settings tab THEN each voice sits on one row (radio, name, gender, play button) in the card style of the forecast cards and the payment method (`rounded-xl` border, `hover:border-primary/50 hover:bg-accent/50`, `ring-1` and a primary name when chosen). What the learner can do (choose by click or keyboard, play a sample, the groups by accent) does not change.

## 5. Out of Scope

5.1. Any backend change other than the list filter of AC5 (backend spec `voice-list-filter`). The rest of the contract of section 2.1 is used as it is.

5.2. A detail page or an `[id]` route. A voice has three editable fields; every action fits a dialog or a row action.

5.3. Deleting a voice (the backend has no endpoint), and changing a voice code, gender or locale.

5.4. Typing a voice code by hand. Only engine voices that are not yet in the catalog can be added.

5.5. Sorting, pagination or a status filter of the voice table. The catalog is small and capped at 100, and the backend list takes only `search`, `locale` and `gender`.

5.6. Changing what the learner voice screens (`/account` voice settings, mock test selector) do. AC26 and AC27 only move their files; AC20 only refreshes their data. One change of look was made at the owner's request (AC28): the voice rows of the settings tab.

5.7. Moving code that is not voice-only: the mock test screens and the result card that read a `VoiceType`, the app preference store (`voiceId`), the shared test fixtures and handlers in `src/testing/`, and the voice-rooms feature (a different domain: LiveKit rooms).

5.8. Translating the admin screens: the other admin pages write Vietnamese text in the components, and this page does the same.

5.9. Bulk actions on several voices.

## 6. Open Questions

6.1. **New voice is created off.** The backend creates every voice `INACTIVE`. Proposal: the add dialog stays simple and the admin turns the voice on from the list (AC12). Alternative: an "turn on after adding" switch in the dialog that sends a second request. It costs another request and a half-done state if the second one fails. Voices are added rarely, so a manual turn-on is acceptable.

6.2. **Resolved: search, accent and gender filters, on the server.** The first draft had none (small catalog). The owner asked for them and for the filtering to be done by the backend, so the backend list takes `search`, `locale` and `gender` (backend spec `voice-list-filter`) and the page sends them (AC5, AC5a).

6.3. **Resolved: every action that changes data asks for confirmation.** Turning a voice on or off and making a voice the default use `ConfirmDialog` (AC16, AC18). Add and edit are forms, so their save button is the confirmation.

6.4. **Sample play in the table.** Proposal: the small `AudioPlayer` play button in the row, as in the learner voice settings, with `useVoiceSample` (AC8). Alternative: a menu item "Nghe thử" in `RowActions`, which would hide the control in a menu.

6.5. **File names.** The voice slice uses `voice.query.ts` (singular) while forecast uses `forecast.queries.ts`. Proposal: keep `voice.query.ts` and add `voice.schema.ts` and a `voiceAdminApi` export inside the existing `voice.api.ts`, so the slice stays consistent with itself.
