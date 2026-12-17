# Practice and Mock Test: Design (Frontend)

> Repository: `speprove-fe`. Branch: `refactor/practice-assessment`. Requirements: [requirements.md](./requirements.md) (approved). Backend contract: `speprove-be/docs/specs/practice-assessment/design.md` section 2.
> Status: **Draft** (step 2, waiting for approval). No source file is edited before step 3 is approved.

---

## 1. Overview

1.1. Two changes, done in two commits (decision 6.5): **commit A** moves files into `src/features/practice/` and renames the route folder, changing only imports and names that a move forces (the front end then still talks to the old contract, so the build passes but the screens are not usable against the new backend); **commit B** changes the contract and the screens. Commit A is verifiable by `pnpm type-check`, `pnpm lint`, `pnpm test:run` and `pnpm build` alone, and `git mv` keeps the history.

1.2. Alternative considered: one commit. Rejected: a diff of 35 moved files and a contract change together cannot be reviewed.

1.3. Alternative considered: two slices, `attempt` and `mock-test`. Rejected: `AttemptDetailTabs` is used by both the practice screen and the mock test result, and a slice may not import another slice's components (rule 1.4). One slice `practice` with two entities follows `billing` (`credit-log`, `credit-package`, `payment`).

## 2. Layout (AC1 to AC5)

### 2.1. Target tree

```
src/features/practice/
  attempt.api.ts            attempt.query.ts        attempt.type.ts
  attempt.schema.ts         attempt.constants.ts    attempt.util.ts
  mock-test.api.ts          mock-test.query.ts      mock-test.type.ts
  mock-test.schema.ts       mock-test.constants.ts
  failure.constants.ts      (the nine failure codes and their message keys)
  hooks/use-mock-test-session.ts   use-recording-countdown.ts (+ test)
  components/
    practice/        question-practice, practice-left, practice-right, practice-bottom-bar,
                     practice-history, history-item, practice-leaderboard, ai-assistant, vocabulary-tab
    attempt-detail/  attempt-detail-tabs, attempt-detail-popovers, attempt-detail-tokens,
                     attempt-detail-types, attempt-detail-utils
    stage-steps.tsx  (new, AC11)
    failure-notice.tsx (new, AC13, AC18)
    mock-test/       mock-test (launch and list), mock-test-room, session-top-bar, cue-card,
                     progress-dots, wave-bars
    mock-test-result/ mock-test-result, question-attempt-item, question-attempt-list,
                     result-score-card (+ test)
    history/         mock-test-history-tab, mock-test-item
```

2.1.1. `attempt.util.ts` is the only new helper file; the rule "helpers go in the folder's `*.util.ts`" applies. Tests sit next to their file.

2.1.2. **Rule (owner, 2026-12-18): everything that only practice uses lives in the slice; a file stays outside only when something else uses it too.** Checked with `rg`:

| Item                                                                                  | Used by                                                                       | Decision                                                                                             |
| :------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| `hooks/use-recording-countdown.ts` (+ test), `SPEAKING_TIME`, `MIN_RECORDING_SECONDS` | practice bottom bar and mock room only                                        | move into the slice (`hooks/`, `attempt.constants.ts`)                                               |
| `SPEAKING_SESSION_TYPE`, `SpeakingSessionType`, `MOCK_TYPE`, `SPEAKING_SESSION_MODE`  | mock test screens only (`MOCK_TYPE` has no user)                              | move to `mock-test.constants.ts` as `MOCK_TEST_TYPE`; delete `MOCK_TYPE` and `SPEAKING_SESSION_MODE` |
| `SessionState` type                                                                   | the room hook and top bar                                                     | `mock-test.type.ts`                                                                                  |
| `SPEAKING_PRICING` exported from `mock-test.tsx`                                      | check with `rg` in task 3                                                     | move to `mock-test.constants.ts`                                                                     |
| `mic-checker.tsx`                                                                     | account mic setting **and** the room                                          | shared: move to `components/shared/mic-checker.tsx` (out of the route folder)                        |
| `hooks/use-recorder.ts`, `components/shared/recorder/*`                               | only practice today, but a generic microphone recorder with no practice logic | stay (already shared by name and by location); noted, not moved                                      |
| `SOCKET_EVENTS` (`constants.ts`)                                                      | practice, billing, notification, one list that must match the backend         | stays; only the two practice names are read from it                                                  |
| `voice-selector`                                                                      | already in `features/voice`                                                   | unchanged                                                                                            |
| `app/[locale]/mock-test/layout.tsx`, the three `page.tsx` files                       | routing                                                                       | stay (Next.js requires them in `app/`)                                                               |

After the move `src/app` keeps for these routes only `page.tsx`, `layout.tsx` and `result/page.tsx`, each importing one slice component; `src/app/[locale]/mock-test/_components` and the practice `_components` folders no longer exist.

2.1.3. Query keys: `attemptKeys` and `mockTestKeys` are defined in `attempt.query.ts` and `mock-test.query.ts`; the entries `attemptKeys` and `speakingSessionKeys` are removed from `queries/query-keys.ts` (AC4). The other consumers of those keys (`account` pages, the socket handlers) import the slice's `*.query.ts` (rule 1.4).

2.1.4. Deleted at the end of commit A: `api-requests/attempt.api-request.ts`, `speaking-session.api-request.ts`, `queries/attempt.query.ts`, `speaking-session.query.ts`, `types/attempt.type.ts`, `speaking-session.type.ts`, `validations/attempt.schema.ts`, `speaking-session.schema.ts`, `hooks/use-mock-test-session.ts`, and their lines in the `index.ts` barrels (barrels are edited, not created). Practice constants in `constants/constants.ts` move to the slice constants; the socket event names stay in `constants/constants.ts` (shared with other features) and must match the backend `SOCKET_EVENTS`.

2.1.5. Route: `app/[locale]/mock-test/[speakingSessionId]` becomes `[mockTestId]` (`git mv`); `useParams` reads `mockTestId`. `src/proxy.ts` lists paths, not param names, so it is unchanged (**Verify** with `rg` in task 1).

## 3. Contract (AC6 to AC10)

### 3.1. Types and constants

3.1.1. `attempt.constants.ts`: `ATTEMPT_STATUS` (`PENDING`, `SCORING`, `DONE`, `FAILED`), `STAGE` (`ASR`, `AZURE`, `JUDGE`), `STAGE_STATUS` (`PENDING`, `RUNNING`, `DONE`, `FAILED`, `SKIPPED`), `IDEMPOTENCY_KEY_HEADER`. Each as `as const` with the derived type. `mock-test.constants.ts`: `MOCK_TEST_STATUS`, `MOCK_TEST_TYPE` (moved from `constants.ts`). `failure.constants.ts`: `SCORING_FAILURE` (nine codes) and `FAILURE_MESSAGE_KEY`, a record from code to the `vi.json` key; an unknown code uses `practice.failure.generic`.

3.1.2. `attempt.type.ts` changes: `AttemptListItem` gets `mockTestId`, `questionId`, `question` (snapshot), `status: AttemptStatus`, `summary`, `failure`, `refundedAt`, and loses `mode`, `speakingSessionId`, `forecastQuestionId`, `retryCount`, `analysisProfile`, `analysisVersion`, `scores`, `analysisMeta`. `AttemptDetail` keeps `transcript`, `evaluation`, `fluencyMetrics`, `pronunciationScores`, `wordAssessments` (the detail shape the backend kept), plus `audioUrl`. `AttemptLeaderBoardType` reads `summary` bands instead of `scores` (**Verify** the leaderboard mapper output in the backend, task 3). `AttemptUpdatedPayload` becomes `{ attemptId, questionId, mockTestId?, status, stages? }`.

3.1.3. `mock-test.type.ts` changes: `MockTestResponseDto` (renamed) has `items`, `result` (with `byPart`, `confidence`, `estimated`), `failures`, `refundedAt`, `status: MockTestStatus`; `MockTestAttempt` reads `question` from the attempt snapshot.

3.1.4. `CurrentQuestionResponse` is unchanged: its `question.id` is already the bank id in the new backend.

### 3.2. Requests

3.2.1. `attempt.api.ts`: `create(body, idempotencyKey)` sends the header `Idempotency-Key`; list and leaderboard params use `questionId`. `mock-test.api.ts`: paths under `/v1/mock-test`. **Verify** that `apiClient` accepts per-request headers; if it does not, add the smallest option to it (one more file, listed to the owner before the change).

3.2.2. `attempt.schema.ts`: `createAttemptSchema = { questionId, audioFileId, mockTestId? }`; `attemptQuerySchema = { questionId }`; leaderboard `{ questionId, band }`. `mock-test.schema.ts`: `createMockTestSchema` unchanged apart from the renamed type constant.

3.2.3. Idempotency (AC8, AC9, decision 6.4): `attempt.util.ts` exports `newIdempotencyKey()` (`crypto.randomUUID()`). The practice bottom bar and `use-mock-test-session.ts` keep a `useRef<{ blob: Blob; key: string }>`: a new recording (new `Blob`) gets a new key; a second press of submit for the same blob reuses the key. State only; nothing is persisted.

3.2.4. Which id (2.2.3 of the requirements): `question-practice.tsx` already loads the forecast question (`useForecastQuestionQuery(routeId)`) and reads `question.questionId`. It passes that bank id as the prop `questionId` to `PracticeHistory`, `PracticeBottomBar` and `PracticeLeaderboard`; they stop calling `useParams`. The route param keeps its name `[questionId]` (it still carries the forecast link id, so no link changes); inside the components the prop is the bank id, and the code names the route value `routeId` (**Verify** the exact names while moving).

### 3.3. Realtime and polling

3.3.1. `practice-history.tsx`: the socket handler compares `payload.questionId` with the bank id prop and calls `queryClient.invalidateQueries({ queryKey: attemptKeys.list({ questionId }) })`. The polling fallback when the socket is down checks `status` in (`PENDING`, `SCORING`) by string.

3.3.2. Stage steps are server state that arrives by socket, so they live in the query cache, not in component state: the single `attempt:updated` listener in `practice-history.tsx` calls `queryClient.setQueryData(attemptKeys.stages(attemptId), payload.stages)` and invalidates the list when `status` changed; `history-item.tsx` reads them with `useQuery({ queryKey: attemptKeys.stages(id), enabled: false })`-style selector (`useAttemptStages(id)` in `attempt.query.ts`, no fetch). Without a socket the key is empty and the item shows the generic "processing" label of today. One listener, no per-item subscription, and the data survives a re-render or a closed and reopened item.

3.3.3. `mock-test:updated` handlers (`mock-test-history-tab`, `mock-test-result`, `mock-test.tsx` if any) invalidate `mockTestKeys` and compare strings.

## 4. Screens (AC11 to AC20)

4.1. **History item** (`history-item.tsx`): `getAttemptStatusMeta(status)` switches on `ATTEMPT_STATUS`. `PENDING` shows the clock, `SCORING` the spinner and `StageSteps`. `DONE` shows the overall band and, when `summary.estimated`, the label `practice.history.estimated`. `FAILED` shows `FailureNotice`. The question text comes from `history.question.content`.

4.2. **`StageSteps`** (new, AC11): props `stages: { name, status }[]`; renders three small rows with an icon per `STAGE_STATUS` and the label `practice.stage.<name>`; `SKIPPED` renders as done with a dash. It uses existing icons (`Check`, `Loader2`, `Circle`) and no new package.

4.3. **`FailureNotice`** (new, AC13, AC18): props `code`, `refundedAt`. Text from `FAILURE_MESSAGE_KEY[code]`, and `practice.failure.refunded` when `refundedAt` is set. No button. `history-item.tsx` renders it under a header row that is disabled for `FAILED`, so the item cannot be opened.

4.4. **No rescore.** The mutations, `ATTEMPT_RESCORE_LIMIT`, `MOCK_TEST_RESCORE_LIMIT`, `rescoreCount` and the `rescore*` messages were removed (backend Revision 1). `mock-test-room.tsx` listens to `mock-test:updated` and, for its own test with status `FAILED`, stops the recording, shows `mock_test.room.stopped_by_failure` and goes to the result page.

4.5. **Mock test result** (`mock-test-result.tsx`): `MOCK_TEST_STATUS` strings in place of `SESSION_STATUS`; the `FAILED` branch lists `failures` (the attempt order and `FailureNotice`-style reason per failed answer, built from `failures[]` joined with `items` by `attemptId`) and the refund notice, with a link back to the history only; `result-score-card.tsx` gets the `byPart` rows and the estimate label. `question-attempt-list/item` read `items[].question` and the attempt of the same `order`.

4.6. **Room and list:** `mock-test-room.tsx`, `session-top-bar.tsx`, `cue-card.tsx` and `mock-test.tsx` change names and the route param only; `use-mock-test-session.ts` sends `{ questionId, audioFileId, mockTestId }` with the key and no `mode` (AC9, AC16). **History tab** (`mock-test-history-tab.tsx`, `mock-test-item.tsx`): new fields and route (AC20).

4.7. **Messages** (`vi.json`): the groups `practice.stage` (three labels), `practice.failure` (nine codes plus `generic`, `refunded`), `practice.history.estimated`, and the same labels reused by the mock test result under `mock_test`. The texts are written in task 7 and reviewed by the owner in the review of that task (decision 6.3). `vi.d.json.ts` is generated by next-intl and is not committed blindly (handoff 4.2.2).

## 5. Data flow

```mermaid
sequenceDiagram
    participant U as Learner
    participant UI as Practice screen
    participant API as /v1/attempt
    participant S as Socket
    U->>UI: stop recording
    UI->>UI: key = same key for the same blob
    UI->>API: upload file, then POST /attempt { questionId, audioFileId } + Idempotency-Key
    API-->>UI: attempt (PENDING)
    S-->>UI: attempt:updated { status SCORING, stages }
    UI->>UI: StageSteps from stages
    S-->>UI: attempt:updated { status DONE or FAILED }
    UI->>API: refetch the list
```

## 6. Error handling and edge cases

6.1. A learner opens `/mock-test/:id/result` of a `FAILED` test by URL: the page shows the failures and the refund notice, never a score (AC18).
6.2. A repeated submit with the same key returns the first attempt: the list shows one item, not two (AC8).
6.3. A leaderboard `404` (hidden question) shows the empty state; the query has `retry: false` for that status (AC10).
6.4. An unknown `failure.code` or stage name (a later backend adds one): the generic text and the raw stage label, no crash.
6.5. A mock test with `estimated: true` shows the label on the card only, not per answer, when its attempts carry no flag in the item (**Verify** the item shape in task 3).
6.6. `INSUFFICIENT_BALANCE` handling in the room and the bottom bar is unchanged.

## 7. Tests

7.1. Moved tests keep passing in commit A (`result-score-card.test.tsx`, and the tests of `account` that import the moved files).
7.2. New tests (commit B), Vitest and Testing Library like the neighbours:

- `attempt.util.test.ts`: a new key per blob, the same key for the same blob (AC8).
- `attempt.schema.test.ts`: the create and query schemas.
- `stage-steps.test.tsx`: every `STAGE_STATUS`, an unknown stage (AC11).
- `failure-notice.test.tsx`: the reason text, no button, the refunded text, an unknown code (AC13).
- `history-item.test.tsx`: `FAILED` with and without refund, `DONE` estimated (AC13, AC14).
- `mock-test-result.test.tsx`: `byPart` rows, `FAILED` with failures and the refund notice (AC17, AC18).
  7.3. Final: `pnpm lint`, `pnpm type-check`, `pnpm test:run`, `pnpm build` (the route folder renamed).

## 8. Risks

8.1. Moving 35 files breaks relative imports and `@/` imports of other features. Mitigation: commit A is moves only; `pnpm type-check` and `rg` for the old paths decide that it is done.
8.2. The route folder rename changes the generated `.next` types; run `pnpm build` once after commit A.
8.3. If `apiClient` cannot send a header, one extra file changes (3.2.1).
8.4. The front end and the backend branches must be deployed together; the old front end is broken against the new backend and the reverse. Merge the two pull requests the same day (handoff 4.3.2 chained pull requests).

## 9. Reuse

`AttemptDetailTabs` and the popover and highlight helpers (field names only), `Skeleton`, `AudioPlayer`, `ConfirmDialog` for nothing new, the socket provider (`useSocket`), the toast wrapper, the form and error helpers of `lib/api-error.ts`. No new package.
