# Forecast Catalog: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `feat/forecast-catalog`.
> Builds on the backend spec `speprove-be/docs/specs/forecast-catalog/` (AC1 to AC14 there).
> Status: **Approved** (owner, 2026-12-15): cue card page next to the topic page; the voice room reads Part 3 the same way; URLs keep `name.id`; the decisions of section 6.

---

## 1. Goal

Keep the learner forecast screens and the voice room working with the new backend forecast contract, and make the Part 2 & 3 tab work like the Part 1 tab: a grid of cue cards that the learner can search and filter by category, and a cue card page with its Part 3 questions. All forecast cards share one look built on the shadcn `Card` and the theme tokens.

## 2. Context

### 2.1. Backend Changes (`speprove-be`, `feat/forecast-catalog`)

2.1.1. `GET /v1/forecast-question` filters by `part` `1` or `2` only. `part=2` returns the cue cards, each with its Part 3 questions in `childPart3`, by `order`. Any other value, the old `2,3` included, answers `422` (backend AC14).

2.1.2. The same route already takes `search` (on the question content) and `category` (one of the six Part 2 categories), and both are optional. A forecast holds at most 100 cue cards and 20 Part 3 questions per cue card (backend `FORECAST_LIMITS`).

2.1.3. A forecast response carries `status`: `DRAFT`, `PUBLISHED` or `ARCHIVED` (backend AC1, AC10). A learner only reaches `PUBLISHED` and `ARCHIVED` forecasts; a `DRAFT` answers `404`.

2.1.4. For a learner, the backend leaves out topics and questions turned off in the bank, and prev and next skip them (backend AC12, AC14). Nothing changes in the response shape.

2.1.5. The admin routes (update, status, delete, `GET /forecast/all`, adding topics and questions by id) have no screen in `speprove-fe`.

### 2.2. Frontend Today

2.2.1. `PART_GROUP` (`src/constants/constants.ts`) is `{ PART1: '1', PART23: '2,3' }`. It is sent as `part` to `/v1/forecast-question` and also used as the tab value in the URL (`?part=2,3`).

2.2.2. Calls that send `PART_GROUP.PART23` and break with the new backend:

- `src/app/[locale]/forecast/[forecastSlug]/category/_components/category-detail.tsx` (cue cards of one category).
- `src/app/[locale]/voice-rooms/[id]/_components/part23-tab-view.tsx` (cue cards in a voice room).

2.2.3. The "Part 2 & 3" tab of `forecast-detail.tsx` shows six category cards (`category-list.tsx`, `category-card.tsx`). Each opens `/forecast/<forecast>/category/<CATEGORY>`, which lists the cue cards of that category with their Part 3 questions (`category-detail.tsx`, `part23-section.tsx`, `cue-card.tsx`). The tab has no search; the Part 1 tab has one, on topic names.

2.2.4. The practice page breadcrumb (`question-practice.tsx`) links a Part 2 or 3 question back to `/forecast/<forecast>/category/<CATEGORY>`.

2.2.5. The voice room Part 2 & 3 tab already shows one cue card list with a category choice and a search box (`part23-tab-view.tsx`).

2.2.6. `ForecastType` (`src/types/forecast.type.ts`) has no `status`, and declares `validFrom`, `validTo`, `isActive` and `stats`, which the backend does not send.

2.2.7. The Part 1 tab is a grid of topic cards (`topic-card.tsx`); a topic opens `/forecast/<forecast>/<topic>.<forecastTopicId>`, a list of question cards (`part1-question-card.tsx`).

2.2.8. The forecast cards (`topic-card.tsx`, `category-card.tsx`, `cue-card.tsx`, `part1-question-card.tsx`) are `Link` elements with long hand-written class lists, each slightly different, not the shadcn `Card` (`src/components/ui/card.tsx`). `cue-card.tsx` uses fixed colors (`bg-slate-*`, `border-emerald-200`) against `docs/UI_GUIDELINES.md` section 4, a raw `<button>` against section 8, and an English label "Discussion Questions" outside `src/messages`.

2.2.9. Question cards and the cue card show a "Luyện ngay" / "Luyện lại" button on hover, and a Part 3 progress bar. The backend sends no `practicedAt`, so the bar always shows `0/N` and the button always says "Luyện ngay".

## 3. User Stories

3.1. As a **learner**, I want the Part 2 & 3 tab to show the cue cards as a grid, with a search box and a category filter, so I find a cue card the same way I find a Part 1 topic.

3.2. As a **learner**, I want to open a cue card on its own page with its bullet points and its Part 3 questions, so I practise a cue card and its follow-up questions together and can go back or share the link.

3.3. As a **learner**, I want every forecast card (topic, cue card, question) to look and react the same way.

3.4. As a **learner in a voice room**, I want the Part 2 & 3 tab to keep loading cue cards after the backend change.

## 4. Acceptance Criteria

- **AC1. Part values.** WHEN the frontend asks `/v1/forecast-question` for Part 1 or for cue cards THEN it sends `part=1` or `part=2`; `2,3` is sent nowhere. The tab value in the URL follows (`?part=1`, `?part=2`).
- **AC2. Voice room.** WHEN a learner opens the Part 2 & 3 tab of a voice room THEN the cue cards load, filtered by the chosen category and search as today; WHEN a cue card is chosen THEN its Part 3 questions are loaded for it (`part=3&parentId=`), as on the cue card page; pinning, prev and next, and jumping to a pinned Part 2 or 3 question work as today.
- **AC3. Cue card grid.** WHEN a learner opens the Part 2 & 3 tab of a forecast THEN it shows a grid of cue card cards in the backend order (one column on mobile, the same columns as the Part 1 topic grid on larger screens), each with its category and its text, instead of the six category cards. A card opens the cue card page. Nothing expands inside the grid.
- **AC4. Search, filter and pages.** WHEN the learner types in the search box or picks a category THEN the grid shows only the matching cue cards; "All" removes the filter. The grid is paged like the Part 1 topic grid. The tab, the category, the search and the page are kept in the URL (`?part=2&category=PLACE&search=park&page=2`), so reload and back keep them; changing tab clears the others.
- **AC5. Cue card page.** WHEN a learner opens a cue card THEN a page shows the cue card text, its bullet points, a link to practise the cue card, and its Part 3 questions in order, each opening its practice page. The page has a breadcrumb back to the forecast tab filtered by the cue card's category.
- **AC6. Links back.** WHEN the practice page breadcrumb points back from a Part 2 or 3 question THEN it opens the cue card page (for Part 3, the page of its cue card). The old address `/forecast/<forecast>/category/<CATEGORY>` redirects to `?part=2&category=<CATEGORY>`.
- **AC6a. Addresses.** A forecast, a topic and a cue card use `name.id` in the URL, as today: `/forecast/<forecast-slug>.<id>`, `/forecast/<forecast>/<topic-slug>.<forecastTopicId>`, `/forecast/<forecast>/cue-card/<text-slug>.<cueCardLinkId>`. The id finds the data; the name is only for reading, so a wrong or old name still opens the page. A practice page stays `/forecast/<forecast>/practice/<forecastQuestionId>`.
- **AC7. One card look.** The topic card, the cue card card, the Part 1 question card and the Part 3 question row are built on the shadcn `Card` (or one shared wrapper of it) with the same border, radius, padding, hover and focus effect. They use only theme tokens (`bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`, `bg-accent`, `text-primary`, ...), no fixed palette class (`slate-*`, `emerald-*`, `gray-*`), so a change in `globals.css` restyles them all. Every text is in `src/messages`.
- **AC8. No practice button.** The "Luyện ngay" / "Luyện lại" buttons are removed: the whole card is the link. The practiced state (and the Part 3 progress bar) is not shown until the backend sends it; see 5.
- **AC9. States.** WHEN a grid or a page is loading THEN skeletons in the shape of the cards show; WHEN nothing matches THEN the shared empty state shows with a short message.
- **AC10. Forecast type.** `ForecastType` has `status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'`, derived from a constant.
- **AC11. Backend contract** (`speprove-be`, `feat/forecast-catalog`, backend AC14). `part=2` returns cue cards with `part3Count` and no nested `childPart3`; `part=3&parentId=<cue card questionId>` returns that cue card's Part 3 questions by `order`. Done on 2026-12-15. Still to do there: the `parent` of a Part 3 question detail gives the cue card's forecast link id in `parent.id` (today it repeats the bank id), so the practice breadcrumb can open the cue card page.
- **AC12. Checks.** `pnpm type-check`, `pnpm lint` and `pnpm test:run` pass; `pnpm build` passes (routing changes).

## 5. Out of Scope

| Item                                                                                                                            | Reason                                                                                                                                                                   |
| :------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin screens for forecasts (edit, status, delete, `/all`, add by id)                                                           | No admin portal in `speprove-fe`                                                                                                                                         |
| Practice progress: `practicedAt` on questions, `stats` on a forecast, a tick or a color on practiced cards, counts per category | Needs practice history from the backend (practice ticket). The practiced color will be a new theme token (for example `--success`) in `globals.css`, not a palette class |
| `validFrom`, `validTo`, `isActive` on `ForecastType`                                                                            | The backend does not send them; removed with the progress ticket                                                                                                         |
| Showing Part 3 inside the grid                                                                                                  | Expanding inside a grid breaks the row (owner, 2026-12-15)                                                                                                               |

## 6. Decisions

6.1. The old category address redirects to the filtered tab (AC6).

6.2. The cue card page is `/forecast/<forecast>/cue-card/<text-slug>.<cueCardLinkId>` (AC6a).

6.3. The cue card grid is paged like the topic grid (page size from the URL, default 12), instead of one request of 100.

6.4. The category filter is a row of buttons ("All" plus the six categories) under the tabs, scrolling sideways on mobile.

6.5. `PART_GROUP` stays, with keys `PART1: '1'`, `PART2: '2'`, `PART3: '3'`.

6.6. A cue card in the grid shows its Part 3 count ("5 câu Part 3") from `part3Count`.

6.7. URLs keep `name.id`; slug-only URLs would need backend slug routes and a slug for questions, and break when a name changes (owner, 2026-12-15).
