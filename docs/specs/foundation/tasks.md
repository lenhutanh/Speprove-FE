# FE Foundation: Tasks

> Repository: `speprove-fe`. Requirements: [requirements.md](./requirements.md). Design: [design.md](./design.md). Evidence: [audit.md](./audit.md).
> Status: **Approved (Branch 1 done and merged into `main`; ready for Branch 2)**. All open decisions (D1, D5, D7, D8, D9) are resolved.
> Evidence column: **test** means an automated test covers it; **code** means a command or a review proves it; **owner** means the owner checks it by hand.
> A task is done when its evidence exists. A branch is done when its gates are green: `type-check`, `lint`, `build`, `test:run` (from branch 2 on). The order of the branches is not exchanged (design 1.2).

---

## Branch 1: `chore/fe-base-clean` (Done & Merged)

| Done | #   | Task                                                                                                                                                                       | Finding, AC | Evidence                                                 |
| :--- | :-- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------- | :------------------------------------------------------- |
| [x]  | 1   | Bundle backup of `chore/upgrade-deps` and `docs/project-docs` in the backup folder of the workspace                                                                        | AC1         | code (`.backup/speprove-fe-pre-clean-2026-11-29.bundle`) |
| [x]  | 2   | Remove the `Co-Authored-By` line from the 6 messages (local rewrite, files unchanged: the trees before and after are equal)                                                | F18, AC1    | code: `git diff` of the two trees is empty               |
| [x]  | 3   | Fixup in the docs branch: remove the hook `pre-push` from `01-system-overview.md`; add `docs/layout-and-index.md`, `docs/docs-update-guidelines.md`, and `AGENTS.md` rules | F41         | code (`0ef7cb0`, `45b0ac9`)                              |
| [x]  | 4   | Commit the block `nextjs-agent-rules` of `AGENTS.md`; add `src/messages/vi.d.json.ts` to `.gitignore` and to the Prettier ignore, remove it from the index                 | F47         | code (`f122dac`)                                         |
| [x]  | 5   | Gate of the branch: `type-check`, `lint` and `build` pass on the rewritten branches                                                                                        | AC1         | code                                                     |
| [x]  | 6   | **Owner:** verify and approve                                                                                                                                              | AC1         | owner                                                    |
| [x]  | 7   | **Owner:** force-push the two branches and merge PR #58 (`chore/upgrade-deps`) and PR #59 (`docs/project-docs`) into `main`                                                | AC1         | owner (`87a1e03`)                                        |

## Branch 2: `ci/quality-gates`

| Done | #   | Task                                                                                                                                                                                             | Finding, AC         | Evidence                                            |
| :--- | :-- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------ | :-------------------------------------------------- |
| [x]  | 8   | Scripts `format:check`, `test`, `test:run`, `test:coverage`; `packageManager` and `engines` in `package.json`                                                                                    | F17, F45, AC2, AC20 | code (`package.json`)                               |
| [x]  | 9   | Vitest with `jsdom`, Testing Library, `user-event`, MSW 3, `vitest-axe`; `src/testing/` with setup, server and fixtures; one test per kind as proof (a util, a hook, a component with a request) | F17, AC10           | test (`4 passed`)                                   |
| [x]  | 10  | Workflow `ci.yml`: `format:check`, `lint`, `type-check`, `test:run`, `build`, `pnpm audit --prod`; Dependabot for npm and Docker                                                                 | F17, AC2, AC19      | code (`.github/workflows/ci.yml`; CI run on push)   |
| [x]  | 11  | commitlint and the `commit-msg` hook next to `pre-commit`                                                                                                                                        | F17, AC2            | code (`commitlint.config.mjs`, `.husky/commit-msg`) |
| [x]  | 12  | Dockerfile: Corepack with the pinned pnpm, pinned Node tag, `HEALTHCHECK` on `app/api/health/route.ts`, `ENV key=value`; the route handler and its test                                          | F40, AC19           | test, code (`route.test.ts`, `Dockerfile`)          |
| [x]  | 13  | Baseline in `docs/09-operations-and-performance/01-baseline.md`: build & route table recorded, bundle/Lighthouse method documented (Lighthouse scores pending FE-M6)                             | F19, AC3            | code                                                |
| [x]  | 14  | Update the minor versions; a table of the majors (take now, later, reason) after reading their release notes; align `@types/node` with Node 24                                                   | F45, AC20           | code (`02-dependencies.md`, `pnpm outdated`)        |

## Branch 3: `fix/request-layer`

| Done | #   | Task                                                                                                                                                                                                                                    | Finding, AC    | Evidence                         |
| :--- | :-- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- | :------------------------------- |
| [ ]  | 15  | List every caller that compares `errorCode` or `success` by hand (`grep`), and write tests of the current behavior of each                                                                                                              | F6, AC14       | test                             |
| [ ]  | 16  | `ApiError` and `http` that throws for every non-success answer; the session codes raise an event; tests of success, `4xx`, `5xx`, network failure, refresh success and failure                                                          | F6, F23, AC14  | test                             |
| [ ]  | 17  | Path values encoded and every `:key` replaced; headers merged; timeout by `AbortSignal`; measure the audio upload against the timeout; no `any` in the file                                                                             | F7, F23, AC9   | test                             |
| [ ]  | 18  | Migrate the callers of task 15 to `isError`, `onError` or `ApiError`                                                                                                                                                                    | F6, AC14       | test                             |
| [ ]  | 19  | Query client defaults and the handler of the session events; key factories for the domains that exist                                                                                                                                   | F10, F29       | test                             |
| [ ]  | 20  | Socket `auth` as a function that asks a new ticket at each connection; remove the debug log; a test with a fake socket that disconnects and reconnects                                                                                  | F20, AC13      | test, owner (network off and on) |
| [ ]  | 21  | Environment: required variables, `z.treeifyError`, one API base URL function; the application stops when a required variable is missing                                                                                                 | F21, AC14      | test                             |
| [ ]  | 22  | `useSearchParamsState` with a total schema; replace the five callers of `useValidatedParams`; remove `validateParams`; tests of a bad value, an unknown key, a repeated key and the user action                                         | F22, F36, AC16 | test                             |
| [ ]  | 23  | `ErrorCodes.INSUFFICIENT_BALANCE` and its use at the four places; remove `resendOtp`; report that compares the `types` and `validations` of each domain with the backend DTOs and schemas (changes are made in the slice of the domain) | F28, F44       | code                             |
| [ ]  | 24  | Documents: request layer and error model; `AGENTS.md`                                                                                                                                                                                   | AC11           | code                             |

## Branch 4: `fix/session-security`

| Done | #   | Task                                                                                                                                                                                           | Finding, AC  | Evidence                |
| :--- | :-- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :---------------------- |
| [ ]  | 25  | Tests of the current behavior: sign-in, reload, logout, a valid cookie with empty storage                                                                                                      | F1, F24      | test                    |
| [ ]  | 26  | Profile query always on, `retry: false`; `useAuth()`; delete the persisted auth store; `AppProvider` without the copy, the overlay and the `id \|\| id`; logout clears the cache               | F1, F24, AC5 | test                    |
| [ ]  | 27  | `getSafeReturnPath` and its use in login, payment and the success dialog; tests of `//evil.example`, `https://evil.example`, `/\evil.example`, `javascript:`, empty, a valid path with a query | F37, AC17    | test                    |
| [ ]  | 28  | Headers and `poweredByHeader: false` in `next.config.ts`; CSP in report-only mode with the sources in use; a test that reads `headers()`                                                       | F2, AC6      | test, owner (`curl -I`) |
| [ ]  | 29  | `proxy.ts` with the list of the owner (D5); tests of the guard                                                                                                                                 | F3           | test                    |
| [ ]  | 30  | **Check before D9:** the body size the `rewrites` accept against the largest audio upload, and the Google flow with `SameSite=Lax` on a staging system; write the result in `audit.md`         | F38, AC18    | owner                   |
| [ ]  | 31  | D9 applied if task 30 passes: API calls through `/api`, backend `SameSite=Lax` (a task in the backend repository); otherwise the CSRF defense in the backend                                   | F38, AC18    | owner                   |
| [ ]  | 32  | Voice-room token kept in memory; the table of checks the backend enforces (upload size and type) confirmed in the backend                                                                      | F4, F39      | code                    |
| [ ]  | 33  | Documents: session, security, headers                                                                                                                                                          | AC11         | code                    |

## Branch 5: `refactor/app-shell`

| Done | #   | Task                                                                                                                                                     | Finding, AC  | Evidence                                   |
| :--- | :-- | :------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :----------------------------------------- |
| [ ]  | 34  | Find why 16 routes are on demand: build with each candidate removed (`setRequestLocale` per page and layout, `getMessages`, `proxy.ts`); write the cause | F46          | code                                       |
| [ ]  | 35  | `error.tsx` and `loading.tsx` per route group, `global-error.tsx`, `global-not-found.tsx`; tests that a thrown error shows the boundary                  | F5, AC4      | test                                       |
| [ ]  | 36  | Root `metadata`, `generateMetadata` on the public pages, `robots.ts`, `sitemap.ts`, one Open Graph image                                                 | F9, AC7      | code: build output                         |
| [ ]  | 37  | `reactStrictMode` on; fix the effects it exposes, one test each                                                                                          | F11, AC9     | test                                       |
| [ ]  | 38  | Public pages static or cached where task 34 allows                                                                                                       | F10, F46     | code: build route table                    |
| [ ]  | 39  | Home page: Server Component shell and small client components for the interactive parts                                                                  | F8, F13, AC8 | code: bundle analyzer against the baseline |
| [ ]  | 40  | Classify the Vietnamese text in code and move the user text to `messages`; read the next-intl guidance on the messages a page needs; D7                  | F12, F27     | code                                       |
| [ ]  | 41  | Documents: rendering, metadata                                                                                                                           | AC11         | code                                       |

## Branch 6: `fix/shared-hooks`

| Done | #   | Task                                                                                                             | Finding, AC   | Evidence   |
| :--- | :-- | :--------------------------------------------------------------------------------------------------------------- | :------------ | :--------- |
| [ ]  | 42  | Tests of the current behavior of `useRecorder`, `useCountdown`, `useRecordingCountdown`, `useMobile`             | F25, F26, F30 | test       |
| [ ]  | 43  | `useRecorder`: one recorder, release on every error path, typed ref, error kinds with translated messages        | F25, AC9      | test       |
| [ ]  | 44  | Deadline-based counters with a shared helper; no side effect in an updater                                       | F26           | test       |
| [ ]  | 45  | `useMobile` with `useSyncExternalStore` and a server snapshot                                                    | F30           | test       |
| [ ]  | 46  | Remove dead code (`storage.util.ts`, `defineRoute`), fix `setLoading` of the loading store and the band `0` rule | F31           | test       |
| [ ]  | 47  | `lib/logger.ts`; classify the 14 `console` calls                                                                 | F15           | code: lint |

## Branch 7: `refactor/shared-ui`

| Done | #   | Task                                                                                                                                                                        | Finding, AC    | Evidence                                         |
| :--- | :-- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------- | :----------------------------------------------- |
| [ ]  | 48  | Try one component (`button`) with `shadcn add --dry-run --diff` and then written, to see how the CLI maps `cn`; record the CLI version                                      | F32            | code                                             |
| [ ]  | 49  | Move custom code out of `ui/` (`ScrollableTabsList`, `audio-player`, `search-input`, `select-input`, `insufficient-balance-dialog`, `recorder/`) and fix the imports        | F33, AC15      | code                                             |
| [ ]  | 50  | Update the components one by one from the registry, keeping the local part in its own file; unify on the package `radix-ui`; remove the unused `@radix-ui/react-*` packages | F14, F32, AC15 | code: the diff list is empty or documented       |
| [ ]  | 51  | Replace `Row` and `Col` by Tailwind grid or `FieldGroup` at the 41 places that exist today, and delete them; D8 for new forms                                               | F34, F35       | code, test (snapshot of the layout of two forms) |
| [ ]  | 52  | Accessibility: names for the 9 icon buttons, the 5 clickable elements as buttons, the `jsx-a11y` rules as errors, `vitest-axe` on the shared components                     | F43            | test                                             |
| [ ]  | 53  | Rules as lint: `react/forbid-elements`, `max-w-` on a page without `Container`, boundary rules of design 2.4; start as `warn` when violations exist                         | F42            | code                                             |
| [ ]  | 54  | Documents: UI, update procedure of shadcn                                                                                                                                   | AC11           | code                                             |

## Branch 8: `feat/billing`

| Done | #   | Task                                                                                                                                                                                                                     | Finding, AC  | Evidence |
| :--- | :-- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------- | :------- |
| [ ]  | 55  | MSW handlers and tests of the current behavior of the payment page, the package card, the modal and the credit history                                                                                                   | AC10         | test     |
| [ ]  | 56  | Move the billing files to `features/billing/` (design 2.5), delete the old files in the same commit                                                                                                                      | D1, F16      | code     |
| [ ]  | 57  | Types and constants: `CreditPackage` with `id`, no `label`, `badge`, `isHighlighted`; `PaymentResponse.expiresAt`; `PAYMENT_STATUS` without `failed`; delete the unused `PaymentStatus`; `SOCKET_EVENTS.PAYMENT_UPDATED` | AC12         | test     |
| [ ]  | 58  | Credit history reads `data` and `meta`, sends `sortOrder`                                                                                                                                                                | AC12         | test     |
| [ ]  | 59  | `usePaymentStatus`: no polling; read on open and on socket reconnect; update from `payment:updated`; refetch on focus; countdown from `expiresAt` with the clock correction (task 60)                                    | AC12, AC13   | test     |
| [ ]  | 60  | Check that the `Date` header of the creation answer is readable by the browser (CORS `Access-Control-Expose-Headers`); if not, drop the correction and say so                                                            | design 3.8.4 | code     |
| [ ]  | 61  | On `success`: invalidate `profile` and `credit-log` through the key factories; the success dialog uses the safe path                                                                                                     | AC12         | test     |
| [ ]  | 62  | Component tests of the modal: event, late event, reconnect, expiry, error; `vitest-axe` on the page and the modal                                                                                                        | AC10         | test     |
| [ ]  | 63  | End-to-end test of the payment in `speprove-testing` against the sandbox                                                                                                                                                 | AC12         | test     |
| [ ]  | 64  | Documents: billing screens and events                                                                                                                                                                                    | AC11         | code     |

## Slices After Branch 8

| Done | #   | Task                                                                                                                                                                                                                                                               | Evidence |
| :--- | :-- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------- |
| [ ]  | 65  | For each slice (authentication and account, practice, mock test, voice rooms, home): read its pages line by line, compare with the documents and the backend module, write the findings in `audit.md`, then a branch with the four-commit shape and the same gates | code     |

---

## Checks of the Owner

| #     | Check                                                                                                                                                   | What to send back                                                          |
| :---- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------- |
| FE-M1 | Run the application on the rewritten `chore/upgrade-deps` (task 6)                                                                                      | what works and what does not                                               |
| FE-M2 | Switch the network off and on during a practice and during the payment modal                                                                            | whether the progress or the payment still arrives (task 20)                |
| FE-M3 | Open `/login?returnUrl=https://evil.example` and sign in                                                                                                | where the browser goes (task 27)                                           |
| FE-M4 | `curl -I` of the deployed home page                                                                                                                     | the response headers (task 28)                                             |
| FE-M5 | Create a payment, pay on the sandbox, watch the modal close by itself, check the points and the history; repeat with the network off during the payment | the log lines of the backend and what the screen showed (billing M3 to M5) |
| FE-M6 | Run Lighthouse and axe on the home page, the forecast list and the payment page after branch 5 and branch 7                                             | the scores against the baseline                                            |
| FE-M7 | Decide D5 (list of routes), D7, D8, D9, and the ignore of `vi.d.json.ts`                                                                                | the answers                                                                |

---

## Traceability: Acceptance Criteria to Tasks

| AC   | Tasks               | Test or command               |
| :--- | :------------------ | :---------------------------- |
| AC1  | 1 to 7              | `git log`, `git status`       |
| AC2  | 8, 10, 11           | CI run                        |
| AC3  | 13                  | `docs/quality/baseline.md`    |
| AC4  | 35                  | boundary tests                |
| AC5  | 25, 26              | `[AC5]` tests                 |
| AC6  | 28                  | header test, FE-M4            |
| AC7  | 36                  | build output                  |
| AC8  | 39, then the slices | bundle analyzer               |
| AC9  | 17, 37, 43          | lint, tests                   |
| AC10 | 9, 55, 62           | `pnpm test:run`               |
| AC11 | 24, 33, 41, 54, 64  | review                        |
| AC12 | 55 to 63            | tests, FE-M5                  |
| AC13 | 20, 59              | `[AC13]` tests, FE-M2         |
| AC14 | 15, 16, 18, 21      | `[AC14]` tests                |
| AC15 | 49, 50              | `shadcn add --dry-run --diff` |
| AC16 | 22                  | `[AC16]` tests                |
| AC17 | 27                  | `[AC17]` tests, FE-M3         |
| AC18 | 30, 31              | FE-M7, a deployed response    |
| AC19 | 10, 12              | CI run, `Dockerfile`          |
| AC20 | 8, 14               | `pnpm outdated`               |

## Notes

- The tasks 30 and 31 depend on D9; tasks 29 on D5; task 40 on D7; task 51 on D8; task 56 on D1.
- A task that finds a result different from the design (for example the cause of task 34) changes the design in the same branch, and the change is written in `design.md`.
- The backend billing branch is not pushed before the tasks 55 to 63 and the checks FE-M5 are done.
