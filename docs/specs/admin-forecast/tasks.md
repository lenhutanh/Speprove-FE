# Admin Forecast Management: Tasks

> Repository: `speprove-fe`. Branch: `feat/admin-forecast`.

---

## Tasks

- [x] **1. Shared utilities, hooks, form & UI primitives**
  - Add `src/utils/date.util.ts` (`formatDate`, `formatDateRange`) and `src/hooks/use-debounce.ts`.
  - Extract `src/components/shared/image-upload.tsx`, `src/components/form/form-image-field.tsx`, and refactor `ProfileAvatarField` to wrap `FormImageField`.
  - Add `src/components/shared/split-view.tsx`, `src/components/shared/empty-state.tsx`, and callback pagination support (`onPageChange`) in `src/components/shared/pagination.tsx`.
  - Add `FILE_PURPOSE.FORECAST_THUMBNAIL`, `PART_KIND`, `CONTENT_STATUS`, `DEFAULT_PAGE_SIZE`, and `images.remotePatterns` in `next.config.ts`.

- [x] **2. Forecast domain constants, types, schemas, API & queries**
  - Extend `src/features/forecast/forecast.constants.ts` with `FORECAST_STATUS_FLOW`, `FORECAST_LIMITS`, status labels & badge variants.
  - Create `src/features/forecast/forecast.types.ts`, `forecast.schema.ts`, `forecast.api.ts`, and `forecast.queries.ts`.
  - Update `speprove-be/src/modules/content/forecast/forecast.validation.ts` (`FORECAST_LIST.filters.year` and `FORECAST_ADMIN_LIST.filters.year`).

- [x] **3. Shared & Admin Forecast UI (`/admin/forecasts`, `/admin/forecasts/[id]`, `/forecast`)**
  - Enable `route.adminForecasts` in `admin-nav.ts` and fix `admin-shell.tsx` mobile `min-w-0 overflow-x-hidden`.
  - Build shared `ForecastCard`, `ForecastHeader`, `QuestionRow` in `src/features/forecast/components/` and sync Learner `/forecast` pages to reuse them (removing unused `forecast-info.tsx`, `category-filter.tsx`, `forecast-card.tsx`).
  - Build `ForecastListView`, `ForecastDetailView`, `ForecastFormDialog`, `ForecastImportDialog`, `ForecastPart1Panel`, `ForecastPart23Panel`, `BankPickerDialog`, and route pages.

- [x] **4. Tests & verification**
  - Add unit/component tests: `date.util.test.ts`, `use-debounce.test.ts`, `empty-state.test.tsx`, `image-upload.test.tsx`, `split-view.test.tsx`, `form-image-field.test.tsx`, `forecast.schema.test.ts`, `forecast-card.test.tsx`, `forecast-header.test.tsx`, `question-row.test.tsx`.
  - Run `pnpm format:check`, `pnpm type-check`, `pnpm lint`, `pnpm test:run --maxWorkers=2`, and `pnpm build` (all 58 test files / 169 tests passing).
