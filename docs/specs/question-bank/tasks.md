# Question Bank: Tasks (Frontend)

> [requirements.md](./requirements.md), [design.md](./design.md). Repository: `speprove-fe`, branch `feat/question-bank` (from `feat/voice-catalog`).
> Status: **Ready** (2026-12-14).

Write tests for pure helpers / components where applicable; verify `pnpm type-check`, `pnpm lint`, `pnpm test:run`, and `pnpm build`.

- [x] 1. Create `src/features/vocabulary/` (`vocabulary.constants.ts`, `vocabulary.type.ts`, `vocabulary.schema.ts`, `vocabulary.api.ts`, `vocabulary.query.ts`) with `GET /v1/vocabulary`, `GET /v1/vocabulary/:id/audio`, `ipa?: string`, 9 `VocabularyType` values, `UPPER_SNAKE` `VOCABULARY_LEVEL`, and `limit = 100` default (AC1, AC2, AC4).
- [x] 2. Add `practice.vocabulary.types` Vietnamese labels and `UPPER_SNAKE` `levels` in `src/messages/vi.json`, and update `PART2_CATEGORY` / `PART2_CATEGORY_OPTIONS` to `UPPER_SNAKE` in `src/constants/constants.ts` (AC3).
- [x] 3. Create shared `src/features/vocabulary/components/vocabulary-item.tsx` (`default` and `compact` variants, displaying `ipa` when present and Vietnamese `type` label with safe fallback) (AC3).
- [x] 4. Update `VocabularyTab` (practice) and `QuestionDetailView` (voice room) to use `useGetVocabularyQuery` and the shared `VocabularyItem` (AC1, AC3, AC4).
- [x] 5. Remove old `vocabulary-suggestion.*` files (`api-requests`, `queries`, `types`, `validations`), `vocabSuggestionKeys` in `src/queries/query-keys.ts`, `VOCABULARY_SUGGESTION_LEVEL*` in `src/constants/constants.ts`, and the two duplicated `vocabulary-item.tsx` files (AC1).
- [x] 6. Add unit tests for `VocabularyItem` rendering (IPA + Vietnamese type/level labels + fallback + compact variant) (AC3, AC5).
- [x] 7. Run `pnpm type-check`, `pnpm lint`, `pnpm test:run`, `pnpm build` (AC5).
- [x] 8. Owner: browser check (Practice Vocabulary tab + Voice Room pinned question vocabulary + audio playback), then commit. (Browser check passed 2026-12-14.)
