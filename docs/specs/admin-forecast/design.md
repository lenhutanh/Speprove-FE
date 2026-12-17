# Admin Forecast Management: Design (Frontend)

> Repository: `speprove-fe`. Branch: `feat/admin-forecast`.

---

## 1. Architecture & File Layout

Generic primitives live in `src/components/shared/`, `src/components/form/`, `src/hooks/`, and `src/utils/` (no `@/features/*` imports). Domain logic and shared/admin forecast UI live inside `src/features/forecast/`, consumed by thin Next.js App Router pages under `src/app/[locale]/admin/forecasts/` and `src/app/[locale]/forecast/`.

### 1.1. Shared Utilities, Hooks & Primitives

- `src/utils/date.util.ts` (`date.util.test.ts`): `formatDate`, `formatDateRange` exported from `@/utils`.
- `src/hooks/use-debounce.ts` (`use-debounce.test.ts`): `useDebounce(value, delay = 400)` exported from `@/hooks`.
- `src/components/shared/image-upload.tsx` (`image-upload.test.tsx`): generic image upload widget (`shape: 'circle' | 'rounded'`, dashed empty frame for `rounded`, preview dialog/drawer, remove action).
- `src/components/form/form-image-field.tsx` (`form-image-field.test.tsx`): RHF `Controller` wrapper around `ImageUpload`; reused by `ProfileAvatarField` and `ForecastFormDialog`.
- `src/components/shared/split-view.tsx` (`split-view.test.tsx`): responsive master-detail `SplitView` (`md:grid-cols-12`, `md:h-[600px]`, independent `ScrollArea`s with `[&_[data-slot=scroll-area-viewport]>div]:!block`, callback-capable `AppPagination`, and mobile `Drawer`) + `SplitViewSkeleton`.
- `src/components/shared/empty-state.tsx` (`empty-state.test.tsx`): shared `EmptyState` wrapping shadcn `<Empty>` with `size: 'default' | 'sm'` and `bordered` options.
- `src/components/shared/pagination.tsx`: `AppPagination` supports both URL-driven navigation and optional `onPageChange?: (page: number) => void` callback mode.
- `next.config.ts`: `images.remotePatterns` allows HTTPS external storage (`**`) and dev `localhost` for `next/image`.

### 1.2. Feature Module (`src/features/forecast/`)

- `forecast.constants.ts`: `FORECAST_PERMISSION`, `FORECAST_STATUS_FLOW`, `FORECAST_LIMITS`, `FORECAST_STATUS_LABELS`, `FORECAST_STATUS_BADGE_VARIANT`, `latestForecastYear`.
- `forecast.schema.ts` (`forecast.schema.test.ts`): `createForecastSchema`, `updateForecastSchema`, `importForecastSchema` (mirrors `speprove-be` `forecast.validation.ts`).
- `forecast.types.ts`: Admin query params, create/update/status/import payloads, `ForecastAdminDetailType`, bank topic/question picker types.
- `forecast.api.ts`:
  - `getAdminList` (`GET /v1/forecast/all`), `getById` (`GET /v1/forecast/:id`), `create` (`POST /v1/forecast`), `update` (`PUT /v1/forecast/:id`), `setStatus` (`PUT /v1/forecast/:id/status`), `remove` (`DELETE /v1/forecast/:id`), `importForecast` (`POST /v1/forecast/import`), `importTopics` (`POST /v1/forecast/:id/import-topics`), `importQuestions` (`POST /v1/forecast-question/import`), plus read-only bank helpers (`GET /v1/topics`, `GET /v1/questions`) and pagination helpers for existing linked IDs.
- `forecast.queries.ts`: TanStack Query keys (`forecastAdminKeys`) and query/mutation hooks with `Promise.all` cache invalidation across `forecastAdminKeys`, `forecastKeys`, `forecastTopicKeys`, and `forecastQuestionKeys` (defined in `src/queries/query-keys.ts`).
- `components/` (shared by Admin & Learner):
  - `forecast-card.tsx` (`forecast-card.test.tsx`): `aspect-[4/3]` `next/image` thumbnail (`p-3 object-contain`) or `bg-muted` + `ImageIcon` placeholder, optional top-right overlay `badge`, title, and single `formatDateRange` / `Quý X / YYYY` period line + `ForecastCardSkeleton`.
  - `forecast-header.tsx` (`forecast-header.test.tsx`): centered `next/image` thumbnail or `bg-muted` + `ImageIcon` placeholder, title, optional `badge`, quarter/year, `validFrom – validTo`, and description + `ForecastHeaderSkeleton`.
  - `question-row.tsx` (`question-row.test.tsx`): `[order]` outline `Badge`, question text, optional `href` (`Link`), optional `trailing` slot.
  - `forecast-search-input.tsx`: shared search input with clear button for forecast split views.
  - `forecast-part1-view.tsx` (`forecast-part1-view.test.tsx`): shared Part 1 `SplitView` using `useForecastTopicListQuery` and `useForecastQuestionListQuery`, consumed by both Learner `TopicListSection` and Admin `ForecastPart1Panel`.
  - `forecast-part23-view.tsx` (`forecast-part23-view.test.tsx`): shared Part 2 & 3 `SplitView` using `useForecastQuestionListQuery`, consumed by both Learner `CueCardListSection` and Admin `ForecastPart23Panel`.
- `components/admin/`:
  - `forecast-list-view.tsx`: `PageHeader`, `FilterBar` (`search` + `status` + `year` + `sortOrder`), 4-column `ForecastCard` grid, `AppPagination`, Create & Import modals.
  - `forecast-detail-view.tsx`: centered `ForecastHeader`, action bar (Edit, Status transition, Draft-only `ConfirmDialog` delete), and `Tabs` (`Part 1`, `Part 2 & 3`).
  - `forecast-form-dialog.tsx`: Create / Edit forecast metadata modal (RHF + Zod + `FormImageField` with `FILE_PURPOSE.FORECAST_THUMBNAIL`).
  - `forecast-import-summary.tsx`: counts of an import shown in the JSON tab of `forecast-form-dialog.tsx` (one add dialog with two tabs, reusing `ImportJsonPanel`).
  - `forecast-part1-panel.tsx`: wraps `ForecastPart1View` with Admin `HasPermission` actions and `BankPickerDialog`s for topics/Part 1 questions.
  - `forecast-part23-panel.tsx`: wraps `ForecastPart23View` with Admin `HasPermission` actions and `BankPickerDialog`s for cue cards/Part 3 questions.
  - `src/components/shared/bank-picker-dialog.tsx` (moved from this folder by the `admin-question-bank` spec): Reusable searchable, paginated multi-select modal for bank topics or bank questions (with optional category filter for Part 2), filtering out `existingIds` already in the forecast.

### 1.3. App Router Pages & Backend Sync

- `src/app/[locale]/admin/forecasts/page.tsx` & `[id]/page.tsx`: thin `PermissionGuard`-wrapped wrappers rendering `ForecastListView` and `ForecastDetailView`.
- `src/app/[locale]/admin/_components/admin-shell.tsx`: `min-w-0 overflow-x-hidden` on `SidebarInset` and `min-w-0` on `<main>` to prevent mobile horizontal overflow.
- `src/app/[locale]/forecast/page.tsx` & `_components/{forecast-list,forecast-detail,topic-list,cue-card-list}.tsx`: synced to use `FilterBar` (`year` + `sortOrder: 'desc'` default via `forecastListQuerySchema`), `EmptyState`, shared `ForecastCard`, `ForecastHeader`, `SplitView`, `QuestionRow`, and shared skeletons.
- `speprove-be/src/modules/content/forecast/forecast.validation.ts`: `FORECAST_LIST.filters` and `FORECAST_ADMIN_LIST.filters` both use `year: yearFilterSchema` instead of `quarter`.

## 2. UI & State Decisions

1. **Dialogs vs Separate Pages**: Create, Edit, Import JSON, Confirm Delete, and Bank Pickers open in `Dialog` / `AlertDialog` to preserve filter/scroll state; content management lives on `/admin/forecasts/[id]`.
2. **Existing ID Exclusion in `BankPickerDialog`**: When opening a picker, existing topic or cue-card IDs are fetched up to `FORECAST_LIMITS` (`100`) rather than relying only on the current page of 12, preventing `RES_002` duplicate-link errors.
3. **URL-Driven List State**: `search`, `status`, `year`, `sortOrder`, and `page` sync with `useSearchParams()` and `router.replace()`.

## 3. Verification Strategy

- **Unit & Component Tests** (`vitest` + `@testing-library/react`):
  - `src/utils/date.util.test.ts`
  - `src/hooks/use-debounce.test.ts`
  - `src/components/shared/empty-state.test.tsx`
  - `src/components/shared/image-upload.test.tsx`
  - `src/components/shared/split-view.test.tsx`
  - `src/components/form/form-image-field.test.tsx`
  - `src/features/forecast/forecast.schema.test.ts`
  - `src/features/forecast/forecast.queries.test.tsx`
  - `src/features/forecast/components/forecast-card.test.tsx`
  - `src/features/forecast/components/forecast-header.test.tsx`
  - `src/features/forecast/components/question-row.test.tsx`
  - `src/features/forecast/components/forecast-part1-view.test.tsx`
  - `src/features/forecast/components/forecast-part23-view.test.tsx`
  - `src/components/shared/bank-picker-dialog.test.tsx`
  - `src/features/forecast/components/admin/forecast-list-view.test.tsx`
  - `src/features/forecast/components/admin/forecast-detail-view.test.tsx`
  - `src/features/forecast/components/admin/forecast-form-dialog.test.tsx`
  - `src/features/forecast/components/admin/forecast-panels.test.tsx`
  - `src/app/[locale]/forecast/page.test.tsx`
- **Static & Build Checks**:
  - `pnpm format:check`
  - `pnpm type-check`
  - `pnpm lint`
  - `pnpm test:run --maxWorkers=2`
  - `pnpm build` (run on user request before final commit)
