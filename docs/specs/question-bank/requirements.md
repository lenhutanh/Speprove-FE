# Question Bank: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `feat/question-bank`.
> Builds on the backend spec `speprove-be/docs/specs/question-bank/`.
> Status: **Approved** (2026-12-14: `limit: 100` for vocabulary list, move vocabulary into `src/features/vocabulary/`).

---

## 1. Goal

Update the frontend to use the new backend question bank and vocabulary endpoints (`GET /v1/vocabulary` and `GET /v1/vocabulary/:id/audio`), display optional IPA pronunciation and Vietnamese labels for the new vocabulary `type` values, and handle paginated vocabulary responses cleanly.

## 2. Context

### 2.1. Backend Changes (`speprove-be`, `feat/question-bank`)

2.1.1. AI vocabulary extraction (`vocabulary-suggestion`) is removed. Vocabulary is now a curated `Vocabulary` catalog linked to questions via `QuestionVocabulary`.

2.1.2. Public endpoints:

- `GET /v1/vocabulary?questionId=&level=&page=&limit=` returns `ACTIVE` words attached to that question, paginated (`{ data: PublicVocabularyDto[], meta: PaginationMeta }`, default `limit = 12`, max `100`).
- `GET /v1/vocabulary/:id/audio?voiceId=` returns `{ audioUrl }`.
- Temporary aliases `/v1/vocabulary-suggestion/approved` and `/v1/vocabulary-suggestion/:id/audio` exist on the backend until the frontend switches to `/v1/vocabulary` and `/v1/vocabulary/:id/audio`.

2.1.3. `PublicVocabularyDto` fields:

- `id`, `questionId`, `text`, `type`, `ipa?`, `meaning`, `example`, `level`.
- `type` is now one of 9 values: `NOUN`, `VERB`, `ADJECTIVE`, `ADVERB`, `PREPOSITION`, `CONJUNCTION`, `PHRASAL_VERB`, `PHRASE`, `IDIOM` (previously `'word' | 'phrase' | 'idiom'`).
- `ipa` is an optional string (e.g. `"/ˈbʌslɪŋ/"`).
- `level` remains `'basic' | 'intermediate' | 'advanced'`.

2.1.4. `Topic`, `Question`, and `Vocabulary` have `ACTIVE` / `INACTIVE` status (admin-only routes). Pinning an inactive question (or a question under an inactive topic / Part 2 cue card) in a voice room answers `404` from `QuestionService.getSummary`.

### 2.2. Frontend Today

2.2.1. `src/api-requests/vocabulary-suggestion.api-request.ts` still calls `/v1/vocabulary-suggestion/approved` and `/v1/vocabulary-suggestion/:id/audio`.

2.2.2. `src/types/vocabulary-suggestion.type.ts` defines `VocabularySuggestion` without `ipa` and types `type` as `string`, and `VocabularySuggestionResponse` as `VocabularySuggestion[]`.

2.2.3. Two learner components render vocabulary items:

- `src/app/[locale]/forecast/[forecastSlug]/practice/[questionId]/_components/vocabulary-item.tsx`
- `src/app/[locale]/voice-rooms/[id]/_components/vocabulary-item.tsx`

Both render `{vocabulary.type}` raw inside a `<Badge>` (which shows `PHRASAL_VERB` or `ADJECTIVE` instead of a Vietnamese label) and do not display `vocabulary.ipa`.

2.2.4. Two views fetch vocabulary for a question:

- `src/app/[locale]/forecast/[forecastSlug]/practice/[questionId]/_components/vocabulary-tab.tsx` passes `questionId` and `level` without `limit` (backend defaults to `12`).
- `src/app/[locale]/voice-rooms/[id]/_components/question-detail-view.tsx` passes `questionId` and `level = undefined` without `limit` (backend defaults to `12`, so a question with more than 12 words across all levels is silently truncated).

2.2.5. `speprove-fe` currently has no admin UI routes (`/admin/*`) for managing topics, questions, or vocabulary.

## 3. User Stories

3.1. As a **learner** practicing a question or viewing a pinned question in a voice room, I want to see the word's IPA pronunciation (when available) and a clear Vietnamese part-of-speech label (e.g. `Danh từ`, `Động từ`, `Cụm động từ`), so I can learn and pronounce it accurately.

3.2. As a **learner**, I want to see all active vocabulary attached to a question without words beyond the 12th being silently dropped.

## 4. Acceptance Criteria

- **AC1.** Frontend calls `GET /v1/vocabulary` and `GET /v1/vocabulary/:id/audio` (replacing `/v1/vocabulary-suggestion/approved` and `/v1/vocabulary-suggestion/:id/audio`), moves the vocabulary module into `src/features/vocabulary/` (removing `vocabulary-suggestion.*` files and `vocabSuggestionKeys` from `src/queries/query-keys.ts`), and removes the duplicated `vocabulary-item.tsx` by sharing one component from `src/features/vocabulary/`.
- **AC2.** `Vocabulary` type includes `ipa?: string` and the 9 `VocabularyType` values (`NOUN`, `VERB`, `ADJECTIVE`, `ADVERB`, `PREPOSITION`, `CONJUNCTION`, `PHRASAL_VERB`, `PHRASE`, `IDIOM`).
- **AC3.** Both practice `VocabularyItem` and voice-room `VocabularyItem` display `ipa` when present and render a localized Vietnamese label for `type` (falling back safely if an unknown value appears).
- **AC4.** Both `VocabularyTab` (practice) and `QuestionDetailView` (voice room) request `limit: 100` so questions with more than 12 words are not silently truncated.
- **AC5.** `pnpm type-check`, `pnpm lint`, and unit/component tests (if added) pass with zero errors.

## 5. Out of Scope

| Item                                                         | Reason                                                                                              |
| :----------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| Admin screens for Topic, Question, and Vocabulary CRUD       | No admin portal exists in `speprove-fe` yet; tracked separately if needed.                          |
| `UPPER_SNAKE` migration for `level` and `category`           | Backend keeps lowercase values for now (`speprove-be/docs/specs/question-bank/requirements.md` §5). |
| Forecast import / forecast-topic / forecast-question changes | Tracked in `feat/forecast-catalog`.                                                                 |

## 6. Open Questions

6.1. **Pagination UX in `VocabularyTab` & `QuestionDetailView`:** Is requesting `limit: 100` sufficient (a single question rarely has >100 curated words), or do you want a "Load more" button using `meta.hasNext`? (Recommended: `limit: 100` for simplicity.)

6.2. **File/symbol rename scope:** Rename `vocabulary-suggestion.*` (`api-request`, `query`, `type`, `schema`) to `vocabulary.*`, or keep `vocabulary-suggestion` names as aliases? (Recommended: rename to `vocabulary.*` cleanly since there are only ~6 call sites.)
