# Admin Forecast Management: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `feat/admin-forecast`.
> Builds on `feat/admin-base` (`AdminShell`, `PermissionGuard`, `FilterBar`, `StatusBadge`, `PageHeader`, `SplitView`, `ImageUpload`, `FormImageField`) and backend `speprove-be/src/modules/content/forecast*`.

---

## 1. Goal

Provide the CMS screens for managing IELTS Speaking Forecasts (`/admin/forecasts` and `/admin/forecasts/[id]`) so authorized admins can list all forecasts (including drafts and archived), create/edit metadata, bulk-import a full forecast JSON payload, manage publication status, delete drafts, and manage Part 1 topics and Part 2/3 questions inside a forecast—while sharing clean, responsive UI primitives (`ForecastCard`, `ForecastHeader`, `QuestionRow`, `SplitView`) with the Learner Forecast Catalog (`/forecast`).

## 2. Context

### 2.1. Backend Contract (`speprove-be`)

- `GET /v1/forecast/all` (`FORECAST:LIST`): offset-paginated list of all forecasts; supports `search` (on `name`), `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `year`, `sortBy` (`createdAt`), `sortOrder` (`asc` | `desc`), `page`, `limit`.
- `POST /v1/forecast` (`FORECAST:CREATE`): create empty draft forecast with `quarter` (1..3), `year` (2020..currentYear+1), optional `description`, optional `thumbnailId` (24-char ObjectId). Backend auto-generates `name` & `slug` from quarter/year and enforces unique `(quarter, year)`.
- `POST /v1/forecast/import` (`FORECAST:CREATE`): bulk import a new draft forecast with `quarter`, `year`, `part1[]` (`{ topicName, questions[] }`, max 100 topics, 1..20 questions/topic), and `part23[]` (`{ cueCard, category, bullets[], part3Questions[] }`, max 100 cue cards, 1..20 part3/cue card). At least one of `part1` or `part23` is required.
- `GET /v1/forecast/:id`: returns forecast details (`DRAFT` is visible to users with `FORECAST:LIST`).
- `PUT /v1/forecast/:id` (`FORECAST:UPDATE`): update `name`, `description`, `thumbnailId` (nullable), `quarter`, `year`.
- `PUT /v1/forecast/:id/status` (`FORECAST:UPDATE`): transition status according to `FORECAST_STATUS_FLOW`:
  - `DRAFT` -> `PUBLISHED` (backend rejects if forecast has 0 questions: `PUBLISH_EMPTY`)
  - `PUBLISHED` -> `ARCHIVED`
  - `ARCHIVED` -> `PUBLISHED`
- `DELETE /v1/forecast/:id` (`FORECAST:DELETE`): deletes a `DRAFT` forecast only (backend rejects non-draft with `DELETE_DRAFT_ONLY`).
- `POST /v1/forecast/:id/import-topics` (`FORECAST:UPDATE`): link bank topic IDs (`topics: string[]`, 1..100) to the forecast.
- `POST /v1/forecast-question/import` (`FORECAST:UPDATE`): link bank question IDs (`questionIds: string[]`, 1..100) for `part: 1` (requires `forecastTopicId`), `part: 2` (cue cards), or `part: 3` (with `forecastId`, `part: 3`, bank question IDs).
- `GET /v1/forecast-topic` & `GET /v1/forecast-question`: read topics, Part 1 questions, Part 2 cue cards, and Part 3 follow-ups of a forecast.

### 2.2. Shared & Domain Primitives

- `route.adminForecasts` (`/admin/forecasts`) is enabled in `ADMIN_NAV_GROUPS` (`src/app/[locale]/admin/_components/admin-nav.ts`).
- `FORECAST_PERMISSION` (`LIST`, `CREATE`, `UPDATE`, `DELETE`) is defined in `src/features/forecast/forecast.constants.ts`.
- Shared UI primitives in `src/components/shared/` and `src/components/form/`: `FilterBar`, `AppPagination` (with URL or callback pagination), `StatusBadge`, `PageHeader`, `HasPermission`, `PermissionGuard`, `ConfirmDialog`, `SplitView`, `ImageUpload`, `FormImageField`.
- Shared forecast UI in `src/features/forecast/components/`: `ForecastCard`, `ForecastHeader`, `QuestionRow`.

## 3. User Stories

1. As an **admin with `FORECAST:LIST`**, I want to view all forecasts in a 4-column card grid with search, status filter, year filter, and sort order so I can quickly find any draft, published, or archived forecast.
2. As an **admin with `FORECAST:CREATE`**, I want to create a new draft forecast via a dialog (with optional thumbnail upload) or import a complete forecast from JSON so I can prepare new quarterly forecasts efficiently.
3. As an **admin with `FORECAST:UPDATE`**, I want to edit forecast metadata, transition forecast status (`DRAFT` -> `PUBLISHED`, `PUBLISHED` <-> `ARCHIVED`), and add Part 1 topics / Part 1-2-3 questions from the question bank on `/admin/forecasts/[id]`.
4. As an **admin with `FORECAST:DELETE`**, I want to delete unused `DRAFT` forecasts with a confirmation dialog, while non-draft forecasts do not expose delete.

## 4. Acceptance Criteria

- **AC1. Navigation & Permission Gate.**
  - Remove `disabled: true` from the Forecast item in `ADMIN_NAV_GROUPS`.
  - `/admin/forecasts` and `/admin/forecasts/[id]` are wrapped in `PermissionGuard` requiring `FORECAST_PERMISSION.LIST`.
  - Unauthorized users are redirected to `route.home` (no forbidden state leak).
  - Create, Import, Edit, Status Change, and Delete controls are gated by `FORECAST_PERMISSION.CREATE`, `FORECAST_PERMISSION.UPDATE`, and `FORECAST_PERMISSION.DELETE` via `HasPermission`.
- **AC2. Forecast List (`/admin/forecasts`).**
  - Standard admin layout from top to bottom:
    1. `PageHeader` with title on the left and primary actions on the right ("Import JSON", "Tạo Forecast", gated by `FORECAST_PERMISSION.CREATE`).
    2. `FilterBar` with `search` (`useDebounce`) + `status` filter (`ALL` | `DRAFT` | `PUBLISHED` | `ARCHIVED`) + `year` filter (`ALL` | recent years) + `sortOrder` (`desc` | `asc` on `createdAt`).
    3. Responsive 4-column (`xl:grid-cols-4`) `ForecastCard` grid below, with `AppPagination`.
  - URL query params sync `search`, `status`, `year`, `sortOrder`, and `page`.
  - Each `ForecastCard` displays: `aspect-[4/3]` thumbnail (or `bg-muted` + `ImageIcon` placeholder when missing) with overlay `StatusBadge` at top-right, forecast `name`, and a single period line (`validFrom – validTo` or `Quý {quarter} / {year}`).
  - Clicking a card navigates to `/admin/forecasts/[id]`.
- **AC3. Create & Edit Forecast Dialogs.**
  - Create dialog validates `quarter` (1..3), `year` (2020..currentYear+1), optional `description` (<= 1000 chars), and optional thumbnail upload (`FormImageField` with `FILE_PURPOSE.FORECAST_THUMBNAIL`).
  - Edit dialog pre-fills `name`, `quarter`, `year`, `description`, and `thumbnailId` (with ability to clear thumbnail -> `null`).
  - Form errors and backend 409/422 errors (e.g., `PERIOD_TAKEN`) are displayed clearly via inline/toast messages.
- **AC4. Bulk Import Forecast Dialog.**
  - Supports pasting or uploading a JSON payload matching `POST /v1/forecast/import` (`quarter`, `year`, `part1`, `part23`) with client-side Zod validation before submission, clear preview counts (topics, cue cards, questions), and error feedback.
  - On success, closes dialog, invalidates forecast list, and navigates to `/admin/forecasts/[id]`.
- **AC5. Status Transition & Delete Draft.**
  - Status action only offers valid transitions from `FORECAST_STATUS_FLOW`:
    - `DRAFT` -> "Xuất bản" (`PUBLISHED`)
    - `PUBLISHED` -> "Lưu trữ" (`ARCHIVED`)
    - `ARCHIVED` -> "Xuất bản lại" (`PUBLISHED`)
  - Delete action is only visible when `status === 'DRAFT'` and requires confirmation in `ConfirmDialog`.
- **AC6. Forecast Detail & Content Management (`/admin/forecasts/[id]`).**
  - Centered `ForecastHeader` shows thumbnail/placeholder, title, `StatusBadge`, `Quý {quarter} / {year}`, `validFrom – validTo`, and description, plus back link and permission-gated quick actions (Edit, Publish/Archive, Delete if Draft).
  - Two tabs: **Part 1** and **Part 2 & 3**, each rendered with responsive `SplitView` (desktop 5/7 fixed-height scrollable columns; mobile bottom `Drawer` detail).
  - Part 1 tab lists paginated `ForecastTopic` items (`limit = 12`) with debounced search and `[order]` `Badge` on the left; selecting a topic loads its Part 1 `QuestionRow` items (`part=1&forecastTopicId=...`). Includes `BankPickerDialog` for "Thêm Topic" (`POST /v1/forecast/:id/import-topics`) and "Thêm câu hỏi" (`POST /v1/forecast-question/import`), excluding already-linked IDs.
  - Part 2 & 3 tab lists paginated Part 2 cue cards (`part=2`, `limit = 12`) with category filter, debounced search, and `[order]` `Badge` on the left; selecting a cue card loads its Part 3 `QuestionRow` items (`part=3&parentId=...`). Includes `BankPickerDialog` (with category filter for Part 2) for "Thêm Cue Card" (`part=2`) and "Thêm câu hỏi Part 3" (`part=3`).
- **AC7. Shared Learner UI & Architecture Checks.**
  - Learner `/forecast` and `/forecast/[forecastSlug]` reuse `ForecastCard` (without status badge), `ForecastHeader`, `SplitView`, and `QuestionRow` (`href` to cue-card/practice pages).
  - Respects FSD ESLint `no-restricted-imports` boundaries (`src/components`, `src/hooks`, `src/lib`, `src/utils` do not import from `@/features/*`).
  - `pnpm format:check`, `pnpm type-check`, `pnpm lint`, `pnpm test:run --maxWorkers=2`, and `pnpm build` pass.

## 5. Out of Scope

- Full Topic Bank CRUD (`/admin/topics`) and Question Bank CRUD (`/admin/questions`) — handled in `feat/admin-question-bank`.
- Creating brand-new individual questions from scratch inside `/admin/forecasts/[id]` (other than via `POST /v1/forecast/import` or picking existing bank items).
