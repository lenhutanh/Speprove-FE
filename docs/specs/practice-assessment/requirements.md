# Practice and Mock Test: Requirements (Frontend)

> Repository: `speprove-fe`. Branch: `refactor/practice-assessment` (same name as the backend branch).
> Follows the backend spec `speprove-be/docs/specs/practice-assessment/` (the contract is its requirements AC2, AC3, AC4, AC13, AC17, AC18, AC22, AC27 and its design section 2). This spec owns the front-end part; the backend spec points here and no longer lists front-end files.
> Status: **Approved** (step 1, 2026-12-18; open questions 6.1 to 6.5 decided as recommended).

---

## 1. Goal

Make the learner screens follow the new backend contract (one `Attempt`, `MockTest`, string statuses, question snapshots, stage progress, final failures with an immediate refund) and move the practice and mock test code into one feature slice, `src/features/practice/`, as the other business modules already are, so the old layer folders (`api-requests`, `queries`, `types`, `validations`) no longer hold practice code.

## 2. Context

### 2.1. Backend contract (built in the backend branch, summarized)

2.1.1. `POST /v1/attempt` takes `{ questionId, audioFileId, mockTestId? }` and an optional `Idempotency-Key` header (1 to 128 characters). `questionId` is the question bank id. A repeated key of the same user returns the first attempt and charges once.

2.1.2. `GET /v1/attempt` lists practice attempts only. `GET /v1/attempt/leaderboard` takes `questionId` and `band` and answers `404` when the question is hidden. `GET /v1/attempt/:id` is the detail. There is no re-score: a failed attempt is final and `GET /v1/attempt/:id` returns no score or analysis for it.

2.1.3. An attempt has `status` (`PENDING`, `SCORING`, `DONE`, `FAILED`), `summary` (the five bands, `confidence`, `estimated`, `transcriptPreview`), `failure` (`{ stage, code, message, at }`), `refundedAt`, `isPublic`, `duration`, and a `question` snapshot (`content`, `part`, `topicName`, `category`, `bulletPoints`, `parentContent`).

2.1.4. `POST /v1/mock-test`, `GET /v1/mock-test`, `GET /v1/mock-test/active-session`, `GET /v1/mock-test/:id`, `GET /v1/mock-test/:id/current-question` replace the `speaking-session` routes. There is no `retry` and no re-score. A mock test has `status` (`NOT_STARTED`, `IN_PROGRESS`, `PROCESSING`, `COMPLETED`, `FAILED`), `items` (each with `order`, `part`, `questionId`, `question`), `result` (five bands, `confidence`, `estimated`, `byPart`), `failures` (`{ attemptId, stage, code }`), `refundedAt`.

2.1.5. Socket `attempt:updated` (practice attempts only) carries `attemptId`, `questionId`, `status` and, while scoring, `stages: [{ name, status }]` in the order `ASR`, `AZURE`, `JUDGE` (stage status `PENDING`, `RUNNING`, `DONE`, `FAILED`, `SKIPPED`). `mock-test:updated` carries `mockTestId` and `status`. The names are unchanged.

2.1.6. A failed attempt or mock test is refunded by the backend in the same step that marks it `FAILED`; the learner gets a persistent notification (already shown by the notification feature).

### 2.2. Frontend today

2.2.1. The new layout rule is in `docs/08-development-guides/01-coding-standards.md` section 1: a slice holds `<entity>.api.ts`, `.query.ts`, `.type.ts`, `.schema.ts`, `.constants.ts`, `hooks/` and `components/`; no new `index.ts`; another slice may import only `*.type.ts` and `*.query.ts`. `billing`, `voice`, `forecast`, `question-bank`, `vocabulary` and `notification` follow it; practice does not.

2.2.2. Practice code is spread over: `api-requests/attempt.api-request.ts` and `speaking-session.api-request.ts`, `queries/attempt.query.ts`, `speaking-session.query.ts` and `query-keys.ts`, `types/attempt.type.ts` and `speaking-session.type.ts`, `validations/attempt.schema.ts` and `speaking-session.schema.ts`, `hooks/use-mock-test-session.ts`, `constants/constants.ts` (statuses, socket names), and about 35 files in `src/app/[locale]/forecast/[forecastSlug]/practice/[questionId]/_components`, `src/app/[locale]/mock-test/**` and `src/app/[locale]/account/_components` (`mock-test-history-tab.tsx`, `mock-test-item.tsx`). The biggest are `mock-test-room.tsx` (559 lines), `practice-bottom-bar.tsx` (340), `mock-test.tsx` (307), `history-item.tsx` (296) and `mock-test-result.tsx` (258).

2.2.3. The practice route `practice/[questionId]` carries the **forecast link id** (all links pass `question.id` of a forecast question), and the screen loads `GET /forecast-question/:id`, whose answer includes the bank `questionId`.

2.2.4. The attempt and mock test code reads numeric statuses, `scores`, `analysisMeta`, `retryCount` and `forecastQuestionId`, and calls `/speaking-session` and `/retry`, so it is broken against the new backend.

## 3. User Stories

3.1. As a **learner**, I want my practice answer to show the three scoring steps as they happen, so I know it is progressing and not stuck.

3.2. As a **learner**, I want a clear reason and a "score again" button when scoring fails, once, so I can recover without paying again.

3.3. As a **learner**, I want to know when a failed answer or mock test was refunded, so I trust the credit I paid.

3.4. As a **learner**, I want my mock test result to show each Part and mark an estimated band, so I understand how the overall band was built.

3.5. As a **developer**, I want all practice code in one feature slice, so a change to practice touches one folder and follows the same rules as the other modules.

## 4. Acceptance Criteria

### 4.1. Structure

- **AC1.** WHEN the code is searched THEN `src/features/practice/` holds `attempt.api.ts`, `attempt.query.ts`, `attempt.type.ts`, `attempt.schema.ts`, `attempt.constants.ts`, `mock-test.api.ts`, `mock-test.query.ts`, `mock-test.type.ts`, `mock-test.schema.ts`, `mock-test.constants.ts`, `hooks/` (with `use-mock-test-session.ts`) and `components/`; the old files in `api-requests`, `queries`, `types`, `validations` and `hooks` are deleted and no `index.ts` references them.
- **AC2.** WHEN the practice screen, the mock test screens and the account mock test history are read THEN their components live in `src/features/practice/components/` (with their tests), and the files under `src/app/` for them are only `page.tsx` and `layout.tsx` that import a component. A component of another area stays where it is.
- **AC3.** WHEN another slice or page needs practice data THEN it imports only `attempt.type.ts`, `attempt.query.ts`, `mock-test.type.ts` or `mock-test.query.ts` (slice rule 1.4); a page under `src/app/` may import a slice component.
- **AC4.** WHEN query keys are used THEN the keys of attempts and mock tests come from the key factories in the slice (`attemptKeys`, `mockTestKeys`) and the entries are removed from `@/queries/query-keys.ts`.
- **AC5.** WHEN the route tree is read THEN the folder `mock-test/[speakingSessionId]` is `mock-test/[mockTestId]`, the URLs `/mock-test` and `/forecast/:slug/practice/:id` are unchanged, and no link changes.

### 4.2. Contract

- **AC6.** WHEN the code is searched THEN `speaking-session`, `SpeakingSession`, `speakingSession`, `forecastQuestionId`, `analysisMeta`, `retryCount`, `failedStage`, `currentStage`, `scores` (as an attempt field), `/retry` and numeric status comparisons no longer appear in the practice code.
- **AC7.** WHEN statuses are used THEN they come from `as const` objects in the `*.constants.ts` files with a derived type (`ATTEMPT_STATUS`, `MOCK_TEST_STATUS`, `STAGE`, `STAGE_STATUS`, `SCORING_FAILURE`), with values equal to the backend strings.
- **AC8.** WHEN the learner submits a practice answer THEN the request sends the bank `questionId` read from `GET /forecast-question/:id`, the recording's `audioFileId`, no `mode`, and an `Idempotency-Key` (a new UUID per recording; the same key when the learner presses submit again for the same recording; a new key for a new recording).
- **AC9.** WHEN the learner answers a mock test question THEN the request sends `questionId`, `audioFileId` and `mockTestId`, with a key by the same rule.
- **AC10.** WHEN the leaderboard is requested THEN the query uses `questionId`, and WHEN the backend answers `404` THEN the screen shows its normal empty or not-found state without an error toast.

### 4.3. Practice screen

- **AC11.** WHEN an attempt is `PENDING` or `SCORING` THEN the history item shows the three steps (`ASR`, `AZURE`, `JUDGE`) with their stage status from the socket event, and the steps reuse the existing progress display when it can show three steps.
- **AC12.** WHEN `attempt:updated` arrives THEN the attempt in the list and the detail are updated or refetched, and the status is read from the string.
- **AC13.** WHEN an attempt is `FAILED` THEN the item shows a reason text chosen from `failure.code` (one Vietnamese text per code, a generic text for an unknown code) and the refund text when `refundedAt` is set. The item has no button, cannot be opened, and shows no score or analysis. There is no retry control: the learner answers again as a new answer.
- **AC14.** WHEN an attempt is `DONE` and `summary.estimated` is true THEN the bands are marked as an estimate (the answer had no recognized words).
- **AC15.** WHEN the history is listed THEN it shows practice attempts only, with the question text from the attempt's `question` snapshot, so an edited or hidden question does not change an old item.

### 4.4. Mock test screens

- **AC16.** WHEN the mock test room runs THEN it reads `items[].question`, the current index and the audio from the backend as before, uses `mockTestId` in the route, and sends answers as in AC9.
- **AC17.** WHEN a mock test result is shown THEN it shows the overall and four bands, the bands of each Part from `result.byPart`, the estimated mark of AC14, and the answers from `items` with their attempts.
- **AC18.** WHEN a mock test is `FAILED` THEN the history item shows the refunded state with no link, and the result page (reached by URL) lists each failed answer with the reason of AC13 and the refund notice, with only a link back to the history. WHEN the room receives `mock-test:updated` with status `FAILED` for its test THEN it stops the recording, shows `mock_test.room.stopped_by_failure` and goes to the result page.
- **AC19.** WHEN `mock-test:updated` arrives THEN the list, the account history and the result page update from the string status.
- **AC20.** WHEN the account mock test history is shown THEN it reads the new fields and links to the new result route.

### 4.5. Quality

- **AC21.** WHEN `pnpm lint`, `pnpm type-check`, `pnpm test:run` and `pnpm build` run THEN they pass with no new warning; the moved tests keep their coverage and new tests cover AC8, AC9, AC11, AC13, AC17 and AC18.
- **AC22.** WHEN the documents of the front end are read THEN `docs/layout-and-index.md`, the system overview (socket events and the feature list) and the AI scoring pointer match the new layout and contract.
- **AC23.** WHEN the backend spec is read THEN its section 3 and tasks 47 to 52 point to this spec instead of listing files.

## 5. Out of Scope

- A new design of the screens: layouts, colors and copy stay except the texts of AC11, AC13, AC14, AC17 and AC18.
- The audio gate, new feedback tabs and the scoring pipeline v2.
- Reordering questions, forecast minimums and the practice topic picker (technical debt F30, F31).
- A new component library or state manager. The mock test room logic (recording, countdown, TTS playback) is moved, not redesigned.
- Admin screens for attempts or mock tests.
- Unlinking or other changes to the forecast pages beyond what AC5 and 2.2.3 need (none).

## 6. Open Questions

6.1. **`speprove-testing`:** `automation/api/practice.api.spec.ts` and `attempt.api.spec.ts` call the old routes and fields. Update them in this ticket (a third repo, one more branch) or in a separate ticket? Recommendation: a separate small ticket right after, because the owner reseeds first and those specs need the new seed.

6.2. **Stage progress:** show the three steps in all cases, or only the current one with a spinner? Recommendation: all three, since the backend sends the ordered list.

6.3. **Failure texts:** one Vietnamese sentence per code (nine codes). Recommendation: write them in `vi.json` under one `practice.failure` group, and the owner reviews the wording in the review of this step.

6.4. **Idempotency key storage:** keep the key in component state per recording (lost on reload, so a reload makes a new key and a new charge if the first request did succeed). Recommendation: state only; a persisted key is more code than the risk deserves.

6.5. **Order of work:** do the structure move first as pure moves (`git mv`, imports only, tests green) in its own commit, then the contract change in a second commit. Recommendation: yes, as the backend did for the mock test rename.
