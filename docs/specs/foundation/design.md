# FE Foundation: Design

> Repository: `speprove-fe` (Next.js 16.4.6, React 19.3.1). Requirements: [requirements.md](./requirements.md). Evidence: [audit.md](./audit.md) (47 findings, F1 to F47), [review-checklist.md](./review-checklist.md).
> Status: **Branch 6 (`fix/shared-hooks`) and `chore/foundation-hardening` complete; ready for Branch 7 (`refactor/shared-ui`)**. Tasks: [tasks.md](./tasks.md).
> A statement that was not checked against a document or a measurement is marked **unverified** and settled by a task before the code that depends on it.

---

## 1. Approach

1.1. **One spec, eight branches.** The spec is shared; the work is cut into branches that each leave the application working and the gates green. The backend billing branch is not pushed until branch 8 is done and the two run together.

| #   | Branch                                    | Content                                                                                                     | Findings                                           | AC                    | Changes behavior |
| :-- | :---------------------------------------- | :---------------------------------------------------------------------------------------------------------- | :------------------------------------------------- | :-------------------- | :--------------- |
| 1   | `chore/upgrade-deps`, `docs/project-docs` | no co-author in the history, the two branches merged, two tool-written files settled                        | F18, F47                                           | AC1                   | no               |
| 2   | `ci/quality-gates`                        | test runner, CI, commit rules, pinned image, baseline, minor updates                                        | F17, F19, F40, F45                                 | AC2, AC3, AC19, AC20  | no               |
| 3   | `fix/request-layer`                       | typed errors, timeout, path encoding, environment, socket ticket, error codes, query keys, URL parameters   | F6, F7, F20, F21, F22, F23, F28, F29, F36, F44     | AC9, AC13, AC14, AC16 | **yes**          |
| 4   | `fix/session-security`                    | session without storage, safe redirect, headers and CSP, route guard, API origin                            | F1, F2, F3, F4, F24, F37, F38, F39                 | AC5, AC6, AC17, AC18  | **yes**          |
| 5   | `refactor/app-shell`                      | error and loading boundaries, metadata, strict mode, query defaults, static rendering, texts                | F5, F8 (shell), F9, F10, F11, F12, F27, F46        | AC4, AC7              | partly           |
| 6   | `fix/shared-hooks`                        | recorder, counters, mobile hook, dead code, logger                                                          | F15, F25, F26, F30, F31                            | AC9                   | partly           |
| 7   | `refactor/shared-ui`                      | shadcn update, custom code out of `ui/`, grid and form layer, accessibility, rules in lint                  | F13 (shared files), F14, F32 to F35, F41, F42, F43 | AC11, AC15            | little           |
| 8   | `feat/billing`                            | the billing slice F1 to F4 of the billing spec, with the new structure                                      | none (the work of the billing spec)                | AC10, AC12            | **yes**          |
| 9+  | one branch per slice                      | authentication and account, practice, mock test, voice rooms, home; each reads its pages line by line first | the pages of the slice                             | AC8 and the slice     | yes              |

1.2. **Order and dependencies.** 1, then 2 (every later branch is checked by CI and has a test runner), then 3 and 4. Branch 8 needs 2 and 3 (the modal reads a socket event and a typed error) and the part of 4 that removes the stored profile; branches 5, 6 and 7 may run before or after 8. Branches 1 to 7 do not change the contract with the backend and merge when green; **branch 8 is released with the backend billing branch**.

1.3. **Shape of a branch**: about four commits grouped by meaning: tests of the current behavior; structure with the behavior unchanged; the behavior change; the documents and the scripts. Branches 1 and 2 are shorter.

1.4. **Rules for every branch.** `type-check`, `lint`, `build` and `test:run` pass; no `--no-verify`; no `Co-Authored-By` line; commits stay local until the owner pushes; code carries a comment only where removing it would let someone break the program; documents are English with decimal numbering; names follow the role suffix of 3.2.

---

## 2. Structure (decision D1)

2.1. **Proposal.** The frontend follows the backend modules. A _slice_ lives in `src/features/<module>/` with the module names of the backend (`billing`, `account`, `auth`, `content`, `practice`, `voice-room`, `file`). Target shared layout: `src/config/` (static app config such as `env.ts`, `routes.ts`, `api-endpoints.ts`), `src/lib/` (clients/infrastructure with I/O or state: `http`, `api-error`, `auth-events`, `logger`, `utils`), `src/utils/` (pure functions only), `src/components/{ui,form,layout,shared,providers}`, `hooks`, `store`, `i18n`, `constants`.
2.1.1. Existing shared files (`envConfig.ts`, `routes/`, `constants/`, `components/app/`, `components/loading/`, `components/pagination/`) migrate incrementally without breaking unmigrated slices.

2.2. **Files of a slice** (the role is the part after the dot, as in the backend): `<entity>.api.ts` (calls through `http`), `<entity>.query.ts` (TanStack hooks and the key factory), `<entity>.type.ts`, `<entity>.schema.ts` (Zod), `<entity>.constants.ts`, and `components/`. The route files stay in `app/`; they only compose components of the slice.

2.3. **Moves.** A slice moves in one branch: the old `api-requests`, `queries`, `types`, `validations` files of that entity are removed in the same commit, so a name never exists twice. A folder that becomes empty is deleted together with its `index.ts`. No new `index.ts` barrel (the backend decided against barrels): imports name the file.

2.4. **Boundaries** (checked by ESLint `no-restricted-imports`, so the rule is not only a document): a slice imports shared code and, from another slice, only its `*.type.ts` and `*.query.ts`; it never imports the components of another slice; shared code never imports a slice.

2.5. **Billing as the model.**

| Today                                                                                                    | After                                                                                 |
| :------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `api-requests/payment.api-request.ts`, `credit-package.api-request.ts`, `credit-log.api-request.ts`      | `features/billing/payment.api.ts`, `credit-package.api.ts`, `credit-log.api.ts`       |
| `queries/payment.query.ts`, `credit-package.query.ts`, `credit-log.query.ts`                             | `features/billing/payment.query.ts`, `credit-package.query.ts`, `credit-log.query.ts` |
| `types/payment.type.ts`, `credit-package.type.ts`, `credit-log.type.ts`; `validations/payment.schema.ts` | `features/billing/*.type.ts`, `payment.schema.ts`                                     |
| `app/[locale]/payment/_components/*`, `account/_components/credit-log-tab.tsx`                           | `features/billing/components/*`                                                       |
| `PAYMENT_STATUS` in `constants/constants.ts`                                                             | `features/billing/payment.constants.ts`                                               |

2.6. Until a slice moves, the old layers keep working; branches 1 to 7 do not move files except where a task says so.

---

## 3. Design by Branch

### 3.1. Branch 1: Clean Base

3.1.1. The two pushed branches are kept as they are in content (audit: they build and pass `type-check` and `lint`). A bundle backup is made, then the trailer is removed from the 6 messages (a rewrite of local history); the owner force-pushes. 3.1.2. One fixup in the docs branch corrects `docs/architecture/overview.md` (the hook `pre-push` does not exist). 3.1.3. `src/messages/vi.d.json.ts` is generated by the next-intl plugin: it is added to `.gitignore` and removed from the index (proposal; the owner decides). The block `nextjs-agent-rules` of `AGENTS.md` is committed once. 3.1.4. The owner runs the application with the new versions (sign-in, forecast, practice, payment page, a voice room) before the merge (the backlog says this was never checked).

### 3.2. Branch 2: Quality Gates

3.2.1. **Test runner.** Vitest with the `jsdom` environment, React Testing Library, `@testing-library/user-event`, MSW 2 for the network, `vitest-axe` for accessibility checks. Layout: a test sits next to its file (`name.test.ts`); the setup, the MSW server and the fixtures are in `src/testing/`. Scripts: `test`, `test:run`, `test:coverage`. 3.2.2. **Coverage**: reported in CI; a threshold of 60 percent of lines for `lib`, `utils`, `hooks` and `features/billing`, raised later (the first measure decides). 3.2.3. **CI** (`.github/workflows/ci.yml`): checkout, pnpm (version from `packageManager`), Node from `.nvmrc`, `pnpm install --frozen-lockfile`, then `format:check`, `lint`, `type-check`, `test:run`, `build`, `pnpm audit --prod`. The `build` step gets dummy public variables. Dependabot for npm and the Docker image. 3.2.4. **Hooks.** `pre-commit` keeps `lint-staged`; `commit-msg` runs commitlint with Conventional Commits. 3.2.5. **Image.** `packageManager` and `engines` in `package.json`; the image installs pnpm through Corepack at that version, the Node tag is pinned, a `HEALTHCHECK` calls a small route handler `app/api/health/route.ts`, `ENV key=value` syntax. 3.2.6. **Baseline** (AC3) in `docs/quality/baseline.md`: bundle size per route from `@next/bundle-analyzer` and the Lighthouse scores (performance, accessibility, best practices, SEO) of the home page and the forecast list on a production build; the method is written so the same numbers can be taken again. 3.2.7. **Dependencies.** The minors are updated in this branch; each major (F45) gets a line in a table (take now, take later, reason) after its release notes are read; none is taken blind.

### 3.3. Branch 3: Request Layer

3.3.1. **`ApiError`** (`src/lib/api-error.ts`): `status`, `errorCode`, `message`, `errors`. `http` returns the parsed body for a success and **throws `ApiError`** for every other answer, including the refresh failure. The session codes (`SESSION_EXPIRED`, `SESSION_REPLACED`, `TOKEN_REUSED`, `INVALID_TOKEN`) still end the session, now through an event that the query client listens to, so `http` no longer imports the store. 3.3.2. **Callers.** Every place that compares `errorCode` or `success` by hand (found by `grep` in the first task) moves to `isError`, `onError` or `try/catch` with `ApiError`; each gets a test. 3.3.3. **Client details.** `encodeURIComponent` on path values and replacement of every `:key`; headers merged (the options cannot drop them); a timeout by `AbortSignal.timeout` with a default of 15 seconds (`NEXT_PUBLIC_API_TIMEOUT_MS`, unverified that 15 seconds fits the audio upload: the task measures it); no `any`. 3.3.4. **Query client.** Defaults: `staleTime` 30 seconds, no retry on `ApiError` with status 400 to 499, one retry otherwise; a `QueryCache` handler for the session events. Key factories per domain (`paymentKeys.detail(id)`). 3.3.5. **Socket.** `auth: (cb) => getTicket().then((ticket) => cb({ ticket }))` so every connection (and reconnection) has a new ticket; the debug `console.log` goes. 3.3.6. **Environment.** The variables are required (the optional ones are marked and used with a guard); `z.treeifyError`; one function builds the API base URL. 3.3.7. **URL parameters.** A hook `useSearchParamsState(schema)` as in the reference project: a total schema (every field has a default or `.catch`), unknown keys ignored, no change of the address on load, the address written only by a user action with default values left out; `validateParams` is removed. 3.3.8. **Contract.** `ErrorCodes` gains `INSUFFICIENT_BALANCE`; `resendOtp` is removed; the `types` and `validations` of each domain are compared with the backend DTOs and schemas in a report (the changes are made in the slice of that domain).

### 3.4. Branch 4: Session and Security

3.4.1. **Session.** The profile query always runs on start (the cookie is the session) with `retry: false`; a `401` means signed out. `useAuth()` returns `user`, `isAuthenticated`, `isLoading` from the query cache only. The persisted auth store is deleted; the persisted preference store keeps `voiceId` and `deviceId`. `AppProvider` no longer copies the profile and no longer shows a full-page overlay for the profile: the header shows a skeleton. Logout calls the backend and clears the query cache. The `id || id` error goes. 3.4.2. **Safe redirect.** `src/utils/safe-redirect.util.ts`: `getSafeReturnPath(raw, origin)` returns a path of the same origin or the home path; used by the login page, the payment page and the success dialog; tests for `//evil.example`, `https://evil.example`, `/\evil.example`, `javascript:`, a missing value and a valid path with a query. 3.4.3. **Headers** in `next.config.ts`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy` with `microphone=(self)` (the practice needs it) and the other powerful features off, `poweredByHeader: false`. HSTS is set at the edge, not in the application. 3.4.4. **CSP** from the Next guide, as static `Content-Security-Policy-Report-Only` in `next.config.ts` (chosen over per-request nonce in `proxy.ts` so public routes keep SSG), omitting `'unsafe-eval'` and `ws:` in production and deriving exact API/backend origins for `connect-src` alongside `https:` and `wss:` for LiveKit/R2 media; enforced after a week without reports.
3.4.6. **API origin (D9).** Staging and production place **Nginx** in front of FE and BE on the same origin (`/api/*`, `/socket.io/*` -> BE; `/*` -> FE), enabling `SameSite=Lax` cookies without routing large audio uploads through Next.js `rewrites`. Google OAuth callback verification with `SameSite=Lax` (Task 30) stays a staging check before launch. 3.4.7. **Client-only checks.** The file and replay checks stay as user experience; a table in `docs/` lists which checks the backend enforces (to confirm). The voice-room token is kept in memory.

### 3.5. Branch 5: Application Shell

3.5.1. **Boundaries.** Shared `src/app/[locale]/error.tsx` and `src/app/[locale]/not-found.tsx` plus root `global-error.tsx`. Dynamic data views render targeted component-level skeletons instead of full-page route `loading.tsx` overrides. 3.5.2. **Metadata.** A root `metadata` with a template title; `generateMetadata` on the public pages; `robots.ts`, `sitemap.ts`, one Open Graph image. 3.5.3. **Strict mode** on, the effects it exposes are fixed with a test each. 3.5.4. **Static rendering (F46).** First task: find why 16 routes are on demand (check `setRequestLocale` in every page and layout, `getMessages`, `proxy.ts`), by building with each candidate removed. The public pages become static or cached where the data allows; the signed-in pages stay dynamic. 3.5.5. **Home page.** A Server Component shell that composes sections; the interactive parts are small client components; this is the first slice of AC8. 3.5.6. **Texts.** The Vietnamese strings in code are classified (user text, log, comment); user text moves to `messages`; `getInitials` and the band labels follow. D7 decides if `[locale]` stays. The next-intl guidance on passing only the needed messages is read first (F12, **unverified**).

### 3.6. Branch 6: Shared Hooks

3.6.1. **Recorder.** One recorder at a time; on any error after the stream exists the tracks and the `AudioContext` are released; typed `recorderRef`; errors kinds `permission_denied`, `no_device`, `unknown` with translated messages. 3.6.2. **Counters.** `useCountdown(deadline)` computes the remaining time from `Date.now()` at each tick, so a late tick does not drift; the recording limit uses the same helper; the payment countdown uses `expiresAt` (3.8.4). No side effect inside a state updater. 3.6.3. **`useMobile`** with `useSyncExternalStore` and a server snapshot. 3.6.4. **Dead code**: `storage.util.ts`, `defineRoute`, the `setLoading` of the loading store (fixed to keep the count), the band `0` rule. 3.6.5. **Logger**: a small `lib/logger.ts` for client errors; the 14 `console` calls move to it or go.

### 3.7. Branch 7: Shared UI

3.7.1. **Update of shadcn.** For each file of `components/ui` run `shadcn add <name> --dry-run --diff`, take the upstream part, keep the local part in its own file, and record the CLI version in `components.json` notes of the docs. Before the bulk, one component is updated to see how the CLI maps the new `cn` import (**unverified**). The imports are unified strictly on the package `radix-ui`; unused `components/ui/combobox.tsx` and `@base-ui/react` are removed, and the 14 `@radix-ui/react-*` packages are removed from `package.json` when no file imports them. 3.7.2. **Custom code out of `ui/`**: `ScrollableTabsList`, `audio-player`, `search-input`, `select-input`, `recorder/` move to `components/shared/` (or `components/app/`); `insufficient-balance-dialog` moves to `features/billing/components/` in Branch 8. Also clean up `components/form/flex.tsx` (empty 0-byte file) and existing `eslint-disable` comments in shared UI (`search-input`, `select-input`, `audio-player`, `profile-avatar-field`). 3.7.3. **Grid and forms.** `Row` and `Col` are replaced by Tailwind grid classes or `FieldGroup`; forms written from now on use thin reusable wrappers (`Form`, `FormInput`, etc.) built on shadcn `Field` + React Hook Form `Controller` (D8); the old `components/form/*` wrappers and shadcn `form.tsx` are removed slice by slice, never in this branch for pages that are not yet migrated. 3.7.4. **Accessibility.** `jsx-a11y` rules `control-has-associated-label` (or an equivalent test), `click-events-have-key-events`, `no-static-element-interactions` as errors; the 9 icon buttons get a name; the 5 clickable elements become buttons; a `vitest-axe` test on the shared components. 3.7.5. **Guidelines as rules.** ESLint `react/forbid-elements` for `button`, `input`, `label`, `textarea`, `select` outside `components/ui` and `components/form`; a `no-restricted-syntax` rule for `max-w-` on a page that does not use `Container`; the existing violations are fixed in the slices, so the rule starts as `warn` and becomes `error` when the count is zero.

### 3.8. Branch 8: Billing Slice

3.8.1. **Structure** as in 2.5. 3.8.2. **Types and constants.** `CreditPackage { id, amount, points, isActive }`; `PaymentResponse.expiresAt: string` (JSON has no `Date`); `PAYMENT_STATUS` loses `failed` and keeps `pending`, `success`, `canceled`, `expired`; the unused interface `PaymentStatus` is deleted; `SOCKET_EVENTS.PAYMENT_UPDATED = 'payment:updated'`; `ErrorCodes.INSUFFICIENT_BALANCE`. 3.8.3. **Credit history.** The list is read from `data` and the pagination from `meta` (the shared `ApiResponse<T[]>`); `sortOrder` is sent. 3.8.4. **Payment modal.** `usePaymentStatus(paymentId, open)` replaces the 2-second polling: the query has no `refetchInterval`; it reads when the modal opens and when the socket connects again; a listener on `payment:updated` writes the new status to the query cache when the event carries the same `paymentId`; the query also refetches when the window gets the focus. The countdown reads `expiresAt` directly (or optional `serverTime` from the backend JSON payload, without depending on CORS `Access-Control-Expose-Headers: Date`). On `success` the keys `profile` and `credit-log` are invalidated through the key factories. 3.8.5. **Insufficient balance** uses the constant. 3.8.6. **Tests.** MSW handlers for create, read, list; a component test of the modal with a fake socket that emits the event, a late event, a reconnect and an expired payment; a test of the hook; the end-to-end payment against the sandbox is the owner check.

---

## 4. Tests

4.1. Pyramid: unit tests (`lib`, `utils`, `hooks`, schemas), component tests (React Testing Library and MSW), end-to-end tests in `speprove-testing` (Playwright, payment and login). 4.2. The test of a branch is written before its change (the current behavior), as in the backend. 4.3. The title of a test starts with the criteria it proves (`[AC13] ...`), so `grep` and `vitest -t` find the tests of one criterion. 4.4. Accessibility checks with `vitest-axe` on shared components and the billing screens; Lighthouse and a manual pass are owner checks.

---

## 5. Documents

5.1. A set written incrementally from real code, following `docs/docs-update-guidelines.md` (decimal numbering, Mermaid diagrams, BE contract sync) and registered in `docs/layout-and-index.md` using the BE-aligned structure: `01-introduction/`, `02-getting-started/`, `03-architecture/`, `04-ui-and-design-system/`, `05-forms-and-validation/`, `06-security-compliance/`, `07-testing/`, `08-development-guides/`, `09-operations-and-performance/`, and `specs/`. 5.2. `PROJECT_OVERVIEW.md` is replaced by `docs/01-introduction/01-system-overview.md` (done in Branch 1). 5.3. `AGENTS.md` and `CLAUDE.md` are updated at each branch that changes a rule (commands, structure, tests). 5.4. Each branch updates the documents of what it changes in the same commit.

---

## 6. Decisions (All Decided by Owner)

| #   | Decision                    | Design                                                                                                                                                                                                                                                                                         |
| :-- | :-------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Layout                      | Slices that mirror the backend modules (section 2); the old layers shrink as slices move                                                                                                                                                                                                       |
| D2  | UI primitives               | **Decided:** Unify strictly on `radix-ui`; remove unused `combobox.tsx` and `@base-ui/react`; `ui/` holds registry files only                                                                                                                                                                  |
| D3  | Server rendering            | Public pages static or server-rendered; signed-in pages client (3.5.4, 3.5.5)                                                                                                                                                                                                                  |
| D4  | Test stack                  | Vitest, Testing Library, MSW, `vitest-axe`; end-to-end in `speprove-testing`                                                                                                                                                                                                                   |
| D5  | Routes that need a login    | **Decided:** Guest-accessible: `/`, `/forecast/**` (including viewing practice questions; prompt login on record/submit), `/mock-test` landing, `/voice-rooms` list, auth routes. Private (`proxy.ts`): `/account/**`, `/payment/**`, `/mock-test/[speakingSessionId]/**`, `/voice-rooms/[id]` |
| D6  | Admin CMS                   | Separate repository later                                                                                                                                                                                                                                                                      |
| D7  | `next-intl` with one locale | **Decided:** Keep `next-intl` and `[locale]`                                                                                                                                                                                                                                                   |
| D8  | Form layer                  | **Decided:** Thin reusable wrappers (`Form`, `FormInput`, etc.) built on `Field` + `Controller` (3.7.3)                                                                                                                                                                                        |
| D9  | API origin                  | **Decided:** Nginx reverse proxy on the same origin (`/api/*`, `/socket.io/*` -> BE; `/*` -> FE) + `SameSite=Lax` (3.4.6); Google OAuth callback check in Task 30                                                                                                                              |

---

## 7. Risks

| Risk                                                                       | Mitigation                                                                                                                 |
| :------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| `http` that throws breaks a caller that expected an error body             | the first task lists every caller by `grep`; each is migrated with a test; branch 3 does not merge with a caller left over |
| Removing the stored profile logs users out or flashes the page             | the session test; the header skeleton; the owner checks sign-in, reload and logout                                         |
| `SameSite=Lax` or the `rewrites` break the Google flow or the audio upload | the two checks of 3.4.6 come first; the fallback is a CSRF defense                                                         |
| A major dependency update breaks the build                                 | one major per commit, after its release notes; the CI and the baseline tell the difference                                 |
| The CSP blocks LiveKit, the socket or images                               | report-only first; enforced after a week of clean reports                                                                  |
| shadcn update overwrites local changes                                     | `--diff` per component; custom code moves out first                                                                        |
| Many branches wait for the owner's push                                    | branches 1 to 7 merge independently; only branch 8 waits for the backend                                                   |

---

## 8. Alternatives Considered

| Option                                                          | Why not                                                                                                    |
| :-------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| One large branch                                                | a red test cannot be traced; one review of thousands of lines; no partial rollback                         |
| Keep the layers by technical role                               | a change of one backend module touches four folders; the backend and the frontend then have different maps |
| Polling the payment every 2 seconds                             | the owner chose the socket and the backend job as the safety net                                           |
| A registry or generics for the payment provider on the frontend | the frontend has no provider logic; the method is data                                                     |
| Rewrite in a new project                                        | the application builds and its ideas work; the problems are local and testable                             |

---

## 9. Release

9.1. Branches 1 to 7 merge into `main` of the frontend when their gates are green. 9.2. Branch 8 and the backend `refactor/billing` are tested together (checks FE-M5 and the billing M3 to M5), then pushed on the same day, the frontend first. 9.3. Nothing is pushed by the assistant; the owner pushes and opens the pull requests.
