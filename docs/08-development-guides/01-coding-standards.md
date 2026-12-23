# Coding Standards

Rules and conventions for writing code in `speprove-fe`.

---

## 1. Feature Slice Layout

1.1. Business modules live in `src/features/<module>/` (e.g., `src/features/billing/`).
1.2. Files inside a slice use flat role suffixes:

- `<entity>.api.ts`: HTTP calls via `apiClient`
- `<entity>.query.ts`: the key factory of the entity (`<entity>Keys`) and its TanStack Query hooks. Code outside `src/features/` keeps its keys in `@/queries/query-keys`
- `<entity>.type.ts`: TypeScript types and DTOs
- `<entity>.schema.ts`: Zod schemas
- `<entity>.constants.ts`: Domain constants
- `hooks/`: Slice-specific hooks (e.g., `use-payment-status.ts`)
- `components/`: Slice UI components and their tests (section 4)

1.3. Do not create new `index.ts` barrel files; import the target file directly.
1.4. Cross-slice imports may only reference another slice's `*.type.ts` and `*.query.ts`, never its `components/` or internal helpers.

## 2. Constants and Types

2.1. **Define constants first, then derive types.** Do not write bare string-union types (`'pending' | 'success' | ...`) when a constant represents the domain values. Declare an `as const` object first and derive the union type from it:

```ts
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  CANCELED: 'canceled',
  EXPIRED: 'expired',
} as const

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]
```

2.2. Do not use `any` (`@typescript-eslint/no-explicit-any` is an error); use `unknown` with narrowing or explicit interfaces.
2.3. All API types must match the backend contract (`id` instead of `_id`, `{ data, meta }` for paginated lists, ISO string timestamps such as `expiresAt: string`).

## 3. UI, Forms, and Accessibility

3.1. Use shared primitives from `@/components/ui` (`radix-ui`), `@/components/form` (`Field` + `Controller`), and `@/components/layout` (`Container`).
3.2. Every interactive element must use semantic `<button>` / `<Link>` with accessible labels; new or migrated components must pass `vitest-axe`.
3.3. Replace polling loops with Socket.io listeners (`useSocket()` + `SOCKET_EVENTS.*`) that update TanStack Query cache directly and refetch on socket reconnect and window focus.

## 4. Tests

4.1. A test sits next to the one file it tests and takes its name: `file.util.ts` and `file.util.test.ts`, `profile-tab.tsx` and `profile-tab.test.tsx`. It tests that file only; two files get two test files. This holds in `app/` too (`robots.ts` and `robots.test.ts`).
4.2. Shared test setup lives in `src/testing/`: `setup.ts`, the MSW `server.ts`, the default request handlers in `handlers/<module>.ts` and the sample data that several tests share in `fixtures/<module>.ts`. A test changes a response for itself with `server.use`. Nothing else goes there.
4.3. The network is faked with MSW at the request level, not by mocking `apiClient` or an `*.api.ts` module. A browser API that MSW does not cover (an `XMLHttpRequest` upload, `matchMedia`) is replaced with `vi.stubGlobal`.
4.4. Act as the user does with `@testing-library/user-event` and find elements by role and accessible name. Assert what the user sees or what the form sends, not the internal state.
4.5. One behavior per `it`, named as a sentence about that behavior. Reset mocks in `beforeEach` (`vi.clearAllMocks()`), because the config does not reset them.
4.6. Coverage (`pnpm test:coverage`) measures all of `src` except generated or non-logic files (`components/ui`, `messages`, `types`, `testing`, `*.d.ts`). `sonar-project.properties` excludes the same paths, so the local number and the Sonar number agree.

## 5. The Practice Slice

5.1. Everything only practice and the mock test use lives in `src/features/practice/`: `attempt.*` and `mock-test.*` files, `failure.constants.ts`, `components/` (history, attempt detail, mock test room, result) and `hooks/`. `use-recorder` and `components/shared/recorder` stay outside because other features record too.
5.2. An attempt is `PENDING`, `SCORING`, `DONE` or `FAILED`; a mock test is `NOT_STARTED`, `IN_PROGRESS`, `PROCESSING`, `COMPLETED` or `FAILED` (constants in `attempt.constants.ts` and `mock-test.constants.ts`). `FAILED` is final: there is no re-score. The backend refunds in the same step, so the item shows the reason (`failure.code`, one text per code and a generic one) and the refund text, has no button, cannot be opened and shows no score.
5.3. A history item gets its signed `audioUrl` from the attempt detail, fetched when the item opens. The list does not carry it (the link lives 15 minutes).
5.4. A recording is sent with the type of its blob (`recordingFile` in `attempt.util.ts`: `recording.wav` with `audio/wav` for the recorder), with an `Idempotency-Key` that stays the same for the same recording.
5.5. The room listens to `mock-test:updated`; when its own test arrives as `FAILED` it stops the recording, tells the learner and opens the result page.
5.6. Pronunciation limits, one set in `PRONUNCIATION_SCORE` (`attempt-detail/answer-marks.ts`): no highlight from 80, amber below 80, red below 60 or when the recognizer reports an error. The labels are "Lỗi nhẹ" (amber) and "Lỗi nặng" (red, underlined). `segmentsOf(criterion, detail)` cuts a transcript into the pieces that `MarkedTranscript` shows.
