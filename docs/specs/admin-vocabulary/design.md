# Admin Vocabulary: Design (Frontend)

> Repository: `speprove-fe` only. Requirements: [requirements.md](./requirements.md). API contract: `speprove-be/docs/specs/admin-vocabulary/design.md`, section 2.
> Status: **Approved** (2026-12-20).

---

## 1. Overview

1.1. Two admin pages and one admin sub-page that follow the question bank screens. The backend must be merged and deployed first.

## 2. Changes

### 2.1. Routes

| Route                                | Screen                                                                | AC           |
| :----------------------------------- | :-------------------------------------------------------------------- | :----------- |
| `/admin/vocabularies`                | word bank, guard `VOCABULARY:LIST`                                    | 1, 3 to 9    |
| `/admin/vocabularies/[id]`           | the word and its questions, guard `VOCABULARY:LIST` + `QUESTION:LIST` | 15, 16       |
| `/admin/questions/[id]/vocabularies` | the question and its words, same guard                                | 10 to 13, 17 |

2.1.1. The existing breadcrumb already handles both sub-pages: "Dashboard › Câu hỏi › <question>" and "Dashboard › Từ vựng › <word>".

2.1.2. The sub-page paths are built from the existing `route` entries; `admin-nav.ts` enables "Từ vựng".

### 2.2. Data Chain (`features/vocabulary/`)

2.2.1. `vocabulary.api.ts` adds `vocabularyAdminApi`; `vocabulary.query.ts` adds the admin hooks (list, detail, questions of a word, counts, and mutations create, update, status, delete, link, unlink, import). Each mutation invalidates the vocabulary keys on settle, including the learner ones.

2.2.2. `vocabulary.type.ts`: `AdminVocabulary` and the payloads. `vocabulary.schema.ts`: `wordSchema`, `importWordsSchema` with the backend bounds. `vocabulary.constants.ts`: statuses, limits, labels. `vocabulary.util.ts`: `pickIpa`.

2.2.3. `hooks/use-vocabulary-filters.ts`: search, type, CEFR level, status and page in the URL; the words of a question use the same hook. The questions of a word filter by search, part, status and page. No sort control.

### 2.3. Components (`features/vocabulary/components/admin/`)

| Component                                            | Content                                                                                                      |
| :--------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| `vocabulary-list-view`, `vocabulary-columns`         | the bank; row actions "Chỉnh sửa", "Xem câu hỏi", on/off, "Xoá"                                              |
| `vocabulary-form-dialog`                             | edit, and add with tabs (single, existing, JSON); with a `questionId`, the new word is already linked (AC28) |
| `question-vocabulary-view`                           | words of a question; one add button, edit, remove                                                            |
| `word-question-view`                                 | questions of a word; "Thêm câu hỏi", remove                                                                  |
| `vocabulary-picker-panel`, `vocabulary-import-panel` | the "existing" and "JSON" tabs, over `BankPickerPanel` and `ImportJsonPanel`                                 |

2.3.1. Reused: `DataTable`, `FilterBar`, `RowActions`, `ConfirmDialog`, `StatusBadge`, `PageHeader`, `BankPickerDialog` (its body is now also exported as `BankPickerPanel`), `ImportJsonPanel`, `useConfirmAction`, and the question bank query hooks.

2.3.2. Pickers: a row is locked when the word's `questionIds` already holds the question. The question picker also shows drafts, locked with "Bản nháp"; `BankPickerOption` gets an optional `disabledReason` for this.

2.3.3. `question-columns` gets a "Từ vựng" count column and the action "Xem từ vựng" (hidden on a draft and without `VOCABULARY:LIST`). `QuestionListView` reads the counts of the visible rows in one request; this covers the topic page and the cue card page too (AC14).

2.3.4. Learner side (AC26): the level tabs add their range to the label, and `vocabulary-item` shows the CEFR code when the word has one, and one sound picked by the locale of the learner's voice (`useVoiceListQuery`, `pickIpa`; AC30).

2.3.5. A new word made on a question page is created with `questionIds: [questionId]`, so it is saved and linked in one request.

### 2.4. Dependencies

2.4.1. From the shared layers: `components/{ui,form,shared,layout}`, `hooks`, `lib/api-client`, `constants`, `routes`, `store`, `types`, `i18n`. No shared layer imports this slice.

2.4.2. From other slices: `question-bank` (`.query`, `.type`, `.constants`) and `voice` (`.query`). `question-bank` imports this slice's `.query` and `.constants`; `practice` imports its item component, as before.

2.4.3. Known gap: coding standard 1.4 allows only `.type` and `.query` across slices. The `.constants` imports (permissions, status labels, picker limit) break it, as `forecast` and `voice` already do on `main`. Fixing it moves those constants to a shared place and belongs to its own refactor.

## 3. Data Flow: Import

1. The admin pastes JSON in the add dialog of the bank or of a question; the browser validates and shows the count.
2. `POST /vocabulary/import { questionId?, words }`.
3. Rate limit, permission, Zod.
4. In one transaction the service creates the missing words and, with a `questionId`, the missing links.
5. The answer's counts show in the dialog; the list and the counts refresh.
