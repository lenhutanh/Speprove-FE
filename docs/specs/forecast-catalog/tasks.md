# Forecast Catalog: Tasks (Frontend)

> Repository: `speprove-fe`. Branch: `feat/forecast-catalog`.
> Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md).
> Status: **Approved** (owner, 2026-12-15). Tick each task when done.

---

- [x] 1. [BE] `part=2` returns `part3Count` and no `childPart3`; `part=3` needs `parentId` (design 2.1, AC11). Done on 2026-12-15 in `speprove-be`.
- [x] 2. [BE] `parent.id` of a Part 3 question detail is the cue card's forecast link id (design 2.2, AC6). Files: `forecast-question.service.ts`, `forecast-question.mapper.ts`, `tests/integration/content/forecast.test.ts`. Check: `pnpm test` in `speprove-be`.
- [x] 3. [FE] Constants, types and query schema: `PART_GROUP` (`PART1`, `PART2`, `PART3`), `FORECAST_STATUS`, `ForecastType.status`, Part 2 `part3Count`, `parentId` in the query type, `forecastDetailQuerySchema` with `part` and `category` (design 3.1, AC1, AC10). Files: `src/constants/constants.ts`, `src/types/forecast.type.ts`, `src/types/forecast-question.type.ts`, `src/validations/forecast.schema.ts`.
- [x] 4. [FE] Voice room on the new contract: `PART2`, Part 3 loaded per chosen cue card (design 3.6, AC2). Files: `voice-rooms/[id]/_components/part23-tab-view.tsx`, `part1-tab-view.tsx`, `room-question-tab.tsx`.
- [x] 5. [FE] `toSlug` with a unit test (design 3.4.4). Files: `src/utils/slug.util.ts`, `src/utils/slug.util.test.ts`, `src/utils/index.ts`.
- [x] 6. [FE] `ForecastLinkCard` on the shadcn `Card` with theme tokens only (design 3.2, AC7, AC8). File: `forecast/_components/forecast-link-card.tsx`.
- [x] 7. [FE] Part 1 on the shared card: topic grid and topic page questions; remove `topic-card.tsx` and `part1-question-card.tsx` (design 3.2.3, 3.3.4, AC7, AC8). Files: `forecast/_components/topic-list.tsx`, `[topicSlug]/_components/part1-question-list.tsx`, `topic-detail.tsx` (`PART_GROUP.PART1`).
- [x] 8. [FE] Part 2 & 3 tab: `CueCardList`, `CategoryFilter`, tab change clears the filters, search on both tabs (design 3.3, AC3, AC4, AC9). Files: `forecast/_components/forecast-detail.tsx`, `cue-card-list.tsx`, `category-filter.tsx`; remove `category-list.tsx`, `category-card.tsx`.
- [x] 9. [FE] Cue card page (design 3.4, AC5, AC6a, AC9). Files: `forecast/[forecastSlug]/cue-card/[cueCardSlug]/page.tsx`, `_components/cue-card-detail.tsx`.
- [x] 10. [FE] Redirect of the old category address and practice breadcrumb to the cue card page; remove `category/_components/` (design 3.5, AC6). Files: `forecast/[forecastSlug]/category/[categorySlug]/page.tsx`, `practice/[questionId]/_components/question-practice.tsx`.
- [x] 11. [FE] Messages: new `forecast` keys, remove `common.practice_now` and `common.practice_again` if unused (design 3.7). Files: `src/messages/vi.json`, `src/messages/vi.d.json.ts`.
- [x] 12. [FE] Checks: `pnpm type-check`, `pnpm lint`, `pnpm test:run`, `pnpm build`; a search for `slate-`, `emerald-`, `gray-` and `PART23` in the changed files finds nothing (AC7, AC12).
- [ ] 13. [FE] Owner check in a browser, mobile and desktop, light and dark: tab Part 2 & 3 (search, category, pages, empty), cue card page, practice breadcrumb, old category link, voice room Part 2 & 3 with pin and prev/next (AC2 to AC9).
