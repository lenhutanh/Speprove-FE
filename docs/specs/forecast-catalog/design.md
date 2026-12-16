# Forecast Catalog: Design (Frontend)

> Repository: `speprove-fe`. Branch: `feat/forecast-catalog`.
> Requirements: [requirements.md](./requirements.md). Backend: `speprove-be/docs/specs/forecast-catalog/`.
> Status: **Approved** (owner, 2026-12-15).

---

## 1. Overview

1.1. The Part 2 & 3 tab works like the Part 1 tab: a paged grid of cards, then a page per item that lists its questions, then the practice page of one question (AC3, AC5).

| Level     | Part 1                             | Part 2 & 3                                                           |
| :-------- | :--------------------------------- | :------------------------------------------------------------------- |
| Tab       | Grid of topics, search on the name | Grid of cue cards, search on the text, category buttons              |
| Item page | Topic page: its Part 1 questions   | Cue card page: the cue card, its bullet points, its Part 3 questions |
| Practice  | `practice/<id>`                    | `practice/<id>`                                                      |

1.2. Every request asks for what its screen shows: the grid asks for cue cards with a Part 3 count (`part=2`), the cue card page asks for one cue card (`GET /:id`) and its Part 3 (`part=3&parentId=`). No screen receives Part 3 it does not show. Measured on the backend with the largest forecast (100 cue cards × 20 Part 3): about 2 ms for the cue cards, 1 ms for the Part 3 of one cue card; the old nested list took 1.3 s for one category.

1.3. One card component draws every forecast card, so the look is set in one place and built only from theme tokens (AC7).

1.4. Alternatives not taken: Part 3 expanding inside the grid (breaks the row heights); a side sheet for Part 3 (no address, back does not close it); slug-only URLs (requirements 6.7).

## 2. Backend Changes (`speprove-be`, `feat/forecast-catalog`)

2.1. Done on 2026-12-15 (AC11): `part=2` gives `part3Count`, `childPart3` is gone, `part=3` needs `parentId`.

2.2. To do: in `GET /forecast-question/:id` of a Part 3 question, `parent.id` becomes the forecast link id of its cue card (found by `{ forecastId, part: 2, questionId: parentId }`, one indexed read on `{ forecastId, questionId }`). `parent.questionId` keeps the bank id. Files: `forecast-question.service.ts` (`findDetails`), `forecast-question.mapper.ts`, a test in `tests/integration/content/forecast.test.ts`.

## 3. Frontend Changes

### 3.1. Constants, Types, Validation (AC1, AC10)

3.1.1. `src/constants/constants.ts`: `PART_GROUP = { PART1: '1', PART2: '2', PART3: '3' } as const`; add `FORECAST_STATUS = { DRAFT: 'DRAFT', PUBLISHED: 'PUBLISHED', ARCHIVED: 'ARCHIVED' } as const`.

3.1.2. `src/types/forecast.type.ts`: `status: ForecastStatus`, where `ForecastStatus` is derived from `FORECAST_STATUS`.

3.1.3. `src/types/forecast-question.type.ts`: Part 2 loses `childPart3` and gets `part3Count?: number`; `ForecastQuestionQueryType` gets `parentId?: string`, and `part` becomes a `PART_GROUP` value.

3.1.4. `src/validations/forecast.schema.ts`: `forecastDetailQuerySchema` takes `part: z.enum(PART_GROUP)` limited to `PART1` and `PART2` (the tabs), default `PART1`, and `category` (one of the six, optional). `z.nativeEnum` is replaced (deprecated).

### 3.2. Shared Card (AC7, AC8)

3.2.1. New `src/app/[locale]/forecast/_components/forecast-link-card.tsx`: a `Link` (from `@/i18n/navigation`) that wraps the shadcn `Card`. Props: `href`, `title`, optional `index` (a number shown before the title), optional `badges` (small labels above the title, `Badge variant='outline'`), optional `meta` (one muted line under the title), and a trailing `ChevronRight`.

3.2.2. Style, one place: `Card` with `gap-0 p-4 transition-colors`; hover `hover:border-primary/40 hover:bg-accent/50`; focus on the link `focus-visible:ring-ring/50 focus-visible:ring-[3px]` with `rounded-xl outline-none`; title `text-sm font-semibold text-foreground` (or `font-medium` when `index` is set); meta `text-xs text-muted-foreground`. Only theme tokens; no `slate-*`, `emerald-*` or `gray-*`.

3.2.3. Users: the topic card (title), the cue card card (badges: category; title: text; meta: Part 3 count), the Part 1 question card (index, title), the Part 3 question row (index, title), the cue card's Part 2 card on its page (badges: Part 2, category; title; bullet points as its body, see 3.4.3). No "Luyện ngay" or "Luyện lại" button and no practiced state (AC8).

3.2.4. Removed: `topic-card.tsx`, `category-card.tsx`, `category-list.tsx`, `category/_components/cue-card.tsx`, `category/_components/part23-section.tsx`, `category/_components/category-detail.tsx`, `[topicSlug]/_components/part1-question-card.tsx`. The keys `common.practice_now` and `common.practice_again` leave `src/messages/vi.json` when nothing else uses them.

### 3.3. Forecast Tabs (AC1, AC3, AC4, AC9)

3.3.1. `forecast-detail.tsx`: tabs `PART_GROUP.PART1` and `PART_GROUP.PART2`. Changing tab sets `part` and clears `search`, `category` and `page`. The search box shows on both tabs, with its placeholder per tab (`search_topic`, `search_cue_card`).

3.3.2. New `src/app/[locale]/forecast/_components/cue-card-list.tsx`, next to `topic-list.tsx` and built the same way: reads `page`, `limit`, `search`, `category` from the URL, calls `useForecastQuestionListQuery({ forecastId, part: '2', category, search, page, limit, sortOrder: 'asc' })`, draws the grid `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` of `ForecastLinkCard`, then `AppPagination`. Loading: the same skeleton grid as the topic list. Empty: `Empty` with `no_cue_cards` (or `no_cue_cards_match` when a search or a category is set).

3.3.3. New `src/app/[locale]/forecast/_components/category-filter.tsx`: `Button size='sm'` for "All" and each `PART2_CATEGORY_OPTIONS` entry, `variant='default'` for the chosen one and `outline` for the others, `aria-pressed`; in a row `flex gap-2 overflow-x-auto` so it scrolls sideways on mobile. It sets `category` and clears `page` through `useQueryParams`.

3.3.4. `topic-list.tsx` draws `ForecastLinkCard` instead of `TopicCard`.

### 3.4. Cue Card Page (AC5, AC6a)

3.4.1. New route `src/app/[locale]/forecast/[forecastSlug]/cue-card/[cueCardSlug]/page.tsx` with `_components/cue-card-detail.tsx`. The static segment `cue-card` wins over `[topicSlug]`.

3.4.2. `cue-card-detail.tsx`: the id is the part after the last `.` of `cueCardSlug` (as `topic-detail.tsx` does). Calls `useForecastQuestionQuery(id)` for the cue card, then, once it has `questionId`, `useForecastQuestionListQuery({ forecastId, part: '3', parentId: questionId, page: 1, limit: 20, sortOrder: 'asc' })` (`PART3_PER_CUE_CARD_MAX`, 20, in `src/constants/constants.ts`, the backend cap). A link that is not a Part 2 question, or a `404`, shows the not-found page.

3.4.3. Layout, like `topic-detail.tsx`: `Breadcrumb` (Forecast › forecast name, linking to `?part=2&category=<category>` › the cue card text, cut), the title `h1` with the category badge, the Part 2 `ForecastLinkCard` to its practice page with the bullet points listed in it, a section title "Part 3", and the Part 3 rows (`ForecastLinkCard` with `index`). Loading: skeletons; no Part 3: a short muted line.

3.4.4. New `src/utils/slug.util.ts` with `toSlug(text, maxLength)`: lower case, accents removed, non-letters to `-`, cut at a word boundary. Used for the cue card address only; the id finds the data. Unit test next to it.

### 3.5. Redirect and Breadcrumbs (AC6)

3.5.1. `category/[categorySlug]/page.tsx` becomes a server page that calls `redirect` from `@/i18n/navigation` to `/forecast/<forecastSlug>?part=2&category=<categorySlug>`. `category/_components/` is deleted.

3.5.2. `question-practice.tsx`: for Part 2 the context link is the cue card page of the question (`question.id`, `question.content`); for Part 3 it is the cue card page of `question.parent.id` and `question.parent.content` (backend 2.2). Its label stays `Part 2 & 3 - <category>`.

### 3.6. Voice Room (AC2)

3.6.1. `part1-tab-view.tsx`, `room-question-tab.tsx`: `PART_GROUP.PART23` becomes `PART_GROUP.PART2`.

3.6.2. `part23-tab-view.tsx`: the cue card list asks `part: '2'`. `childPart3List` comes from a new `useForecastQuestionListQuery({ forecastId, part: '3', parentId: selectedCueCard.questionId, page: 1, limit: 20, sortOrder: 'asc' })`, enabled when a cue card is chosen. Pinning, prev and next, and the jump to a pinned Part 3 question wait for that list as they wait for the cue card list today.

### 3.7. Messages

3.7.1. `src/messages/vi.json`, namespace `forecast`: `search_cue_card`, `all_categories`, `part3_count` (`{count} câu Part 3`), `part3_title`, `no_cue_cards`, `no_cue_cards_match`, `no_part3_yet`; `common.practice_now` and `common.practice_again` are removed. `src/messages/vi.d.json.ts` is generated by next-intl on the next build.

## 4. Data Flow

4.1. Tab Part 2 & 3: URL `?part=2&category=PLACE&search=park&page=1` → `GET /v1/forecast-question?forecastId&part=2&category=PLACE&search=park&page=1&limit=12` → grid of cue cards with `part3Count`.

4.2. Cue card page: `/forecast/<f>/cue-card/describe-a-park.<linkId>` → `GET /v1/forecast-question/<linkId>` → `GET /v1/forecast-question?forecastId&part=3&parentId=<questionId>&limit=20` → Part 2 card and Part 3 rows.

4.3. Practice: `/forecast/<f>/practice/<linkId>` (unchanged) → breadcrumb back to the cue card page.

## 5. Error Handling and Edge Cases

5.1. A cue card id that is not Part 2, or answers `404` (a draft, a hidden question), shows the not-found page.

5.2. A `category` value in the URL that is not one of the six is dropped by the schema (default: none).

5.3. A page number past the end shows the empty state, as the topic list does.

5.4. A Part 3 question whose cue card is hidden answers `404` on the backend, so its practice page is already not reachable.

## 6. Risks

6.1. Old bookmarks to a category page keep working through the redirect; bookmarks to practice pages do not change.

6.2. The voice room loads Part 3 in a second request after a cue card is chosen (about 1 ms on the backend plus the network).

6.3. Not checked in a browser by the agent: the owner checks the screens on mobile and desktop, light and dark (tasks).
