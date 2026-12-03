# FE Foundation: Requirements

> Repository: `speprove-fe` (Next.js 16.4.6, React 19.3.1). Released together with the backend billing change ([billing spec](../../../../speprove-be/docs/specs/billing/tasks.md), tasks F1 to F4).
> Evidence: [audit.md](./audit.md) (47 findings) and [review-checklist.md](./review-checklist.md) (the areas that must all be covered). This document says **what must be true**; the design says how.
> Status: **Branch 6 (`fix/shared-hooks`) and `chore/foundation-hardening` complete; ready for Branch 7 (`refactor/shared-ui`)**.

---

## 1. Goal

Bring the frontend to a state that can be released and maintained: a clean base, quality gates in CI, the practice of the Next.js production checklist for the installed version, security that follows the OWASP guidance for a browser client, accessibility at WCAG 2.2 level AA, a measured performance baseline, a request layer that agrees with the backend contract, and documents written from the real code. The billing change is the first piece of work done on this base.

---

## 2. Context

### 2.1. State of the Repository

2.1.1. The branches `chore/upgrade-deps` and `docs/project-docs` have been cleaned (`Co-Authored-By` removed), updated with `AGENTS.md` rules and `docs/layout-and-index.md`, and merged into `main` (PR #58, PR #59). `src/messages/vi.d.json.ts` is gitignored and untracked.
2.1.2. There is a Husky `pre-commit` hook (`lint-staged`) and the scripts `type-check` and `format`. There is no CI, no commit-message hook, no test runner and no `format:check` script.
2.1.3. 301 TypeScript files, about 26,000 lines. The layers are by technical role (`api-requests`, `queries`, `types`, `validations`, `store`, `hooks`, `utils`, `constants`). The backend is organized in modules (`billing`, `account`, `content`, `practice`...).
2.1.4. The audit read about 15 percent of the lines in full; the rest was searched by pattern. The review is not finished (audit.md, section 3).

### 2.2. Problems in the Current Code

Each line is a problem the requirements must remove; the evidence, the severity and the sources are in [audit.md](./audit.md).

2.2.1. **Session and security.** The user profile is kept in `localStorage`; the session of a valid cookie is lost when the storage is empty; `returnUrl` is followed without a check (open redirect); there are no security headers or CSP; the API is called from another origin with cookies set `SameSite=None` and no CSRF defense; several checks only look like controls; the image build is not pinned (F1, F2, F4, F24, F37, F38, F39, F40).
2.2.2. **Requests and errors.** A failed request is returned as a success value, so the data layer cannot tell failure from success; the socket cannot reconnect because its ticket is single use; environment validation accepts missing values; the request client does not encode path values, has no timeout and lets an option replace all headers (F6, F20, F21, F23).
2.2.3. **Rendering and data.** 13 pages and two thirds of the files are Client Components; every request is made on the client; strict mode is off; there is no metadata, no `robots`, no `sitemap` (F8, F9, F10, F11, F12).
2.2.4. **Errors and loading.** No `error.tsx`, `loading.tsx` or `global-error.tsx` (F5).
2.2.5. **Structure.** Files of 600 to 1,300 lines; the layers are by technical role while the backend is by module; two import styles of Radix; `Row` and `Col` rebuild a grid that Tailwind and shadcn give; three form layers; custom code inside generated shadcn files (F13, F14, F16, F32 to F35).
2.2.6. **Pre-built layer.** Counters that drift, a recorder that keeps the microphone on after an error, a parameter validator that can throw and erases foreign parameters, a profile copied into a store, dead code, and about 330 lines of text that bypass `next-intl` (F22, F25, F26, F27, F29 to F31, F36).
2.2.7. **Accessibility and rules of the project.** 9 of 16 icon-only buttons have no name; 5 clickable elements have no keyboard support; the project's own `UI_GUIDELINES.md` is only partly followed (F42, F43).
2.2.8. **Gates, documents and dependencies.** No test and no CI; the overview document is out of date; 16 dependencies are behind, 8 of them by a major version; the contract of the endpoints matches except one dead entry (F7, F15, F17, F18, F41, F44, F45).

### 2.3. Decisions Already Taken

2.3.1. The base comes first and the slices follow, as in the backend refactor. 2.3.2. Billing is the first slice and is released together with the backend: nothing is pushed until the frontend has caught up and the two run together. 2.3.3. The admin CMS is a separate repository later (D6). 2.3.4. Documents are in English, a commit has no `Co-Authored-By` line, and the owner pushes.

---

## 3. Users and Stories

3.1. As a **learner**, I want pages that load fast, keep working after a network drop and tell me clearly what went wrong, so that a practice or a payment is not lost. 3.2. As a **learner using a keyboard, a screen reader or a phone**, I want every control to have a name and to be reachable, so that I can use the product. 3.3. As a **developer**, I want a request layer, a shared UI and a test suite that I can change without fear, and documents that match the code. 3.4. As the **owner**, I want a release in which the frontend and the backend change together and every gate is green before anything is pushed.

---

## 4. Standards That Must Hold

4.1. The **production checklist** and the guides of Next.js 16.4.6 (`node_modules/next/dist/docs/`): routing and rendering, data fetching, error handling, security, metadata, Core Web Vitals. 4.2. **OWASP** guidance for a browser client: injection, authentication and session, access control (redirects), security configuration, vulnerable components, logging; the exact list is fixed in the design. 4.3. **WCAG 2.2 level AA** for names, keyboard, focus, contrast and forms. 4.4. **Core Web Vitals**: the thresholds are taken from the measured baseline (AC3) and must not get worse; the targets are set in the design. 4.5. **Dependencies**: current minor versions, every major decision written (AC20). 4.6. **Backend contract**: the methods, paths, payloads, error codes and validation rules agree with the backend contract documents (`speprove-be/docs/08-integration-contracts/`). 4.7. **Project rules**: `docs/UI_GUIDELINES.md` and the coding rules of the repository; the rules that can be checked by a tool are checked in CI.

---

## 5. Decisions (Decided by Owner)

| #   | Decision                                   | Resolution                                                                                                                                                                                                                                                                                       |
| :-- | :----------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Layout                                     | **Feature slices** in `src/features/<module>/` mirroring BE modules (`billing` first, migrated slice by slice)                                                                                                                                                                                   |
| D2  | UI primitives                              | Unify strictly on `radix-ui` as the shadcn `new-york` registry does; remove unused `components/ui/combobox.tsx` and `@base-ui/react`; `ui/` holds registry components only (F32, F33)                                                                                                            |
| D3  | Which pages render on the server           | Public pages (home, forecast); pages of a signed-in user stay client                                                                                                                                                                                                                             |
| D4  | Test stack                                 | Vitest and React Testing Library with MSW in this repository; end-to-end tests stay in `speprove-testing`                                                                                                                                                                                        |
| D5  | Where a route needs a login (F3)           | **Guest-accessible:** `/`, `/forecast/**` (including viewing practice question details; prompt login on record/submit), `/mock-test` landing, `/voice-rooms` list, auth routes. **Private (`proxy.ts`):** `/account/**`, `/payment/**`, `/mock-test/[speakingSessionId]/**`, `/voice-rooms/[id]` |
| D6  | Admin CMS                                  | A separate repository later, not part of this spec                                                                                                                                                                                                                                               |
| D7  | The routing of `next-intl` with one locale | **Keep `next-intl` and `[locale]`**                                                                                                                                                                                                                                                              |
| D8  | Form layer for new forms                   | Thin reusable wrappers (`Form`, `FormInput`, etc.) built on shadcn `Field` + RHF `Controller` and Tailwind grid; old `components/form/*` and `Row`/`Col` shrink slice by slice                                                                                                                   |
| D9  | How the browser reaches the API            | **Nginx reverse proxy** on the same domain (`/api/*`, `/socket.io/*` -> BE; `/*` -> FE) with `SameSite=Lax` in staging/production (avoiding Next.js `rewrites` 10 MB body limit for audio uploads); local dev may use `rewrites` or CORS                                                         |

---

## 6. Out of Scope

6.1. The admin CMS (D6). 6.2. New features. 6.3. A redesign of the screens. 6.4. A change of the i18n library.

---

## 7. Acceptance Criteria (proposed)

| ID   | Criterion                                                                                                                                                                | Evidence                                                |
| :--- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| AC1  | The base is clean: no `Co-Authored-By` in the history, the two branches merged, no uncommitted file                                                                      | `git log`, `git status`                                 |
| AC2  | CI runs `format:check`, `lint`, `type-check`, `test:run` and `build` on every push and pull request; Husky `pre-commit` and a `commit-msg` hook (commitlint) run locally | CI run                                                  |
| AC3  | A baseline is recorded before any refactor (bundle size of the main routes, Lighthouse of the home and forecast pages)                                                   | document in `docs/`                                     |
| AC4  | Shared `[locale]/error.tsx`, `[locale]/not-found.tsx`, and `global-error.tsx` exist; dynamic views render component-level skeletons                                      | test, review                                            |
| AC5  | No profile or token in `localStorage`; the session is the cookie and `/account/me`                                                                                       | test, code                                              |
| AC6  | Security headers are set; the CSP runs in report-only mode                                                                                                               | response headers                                        |
| AC7  | The public pages have metadata; `robots` and `sitemap` exist                                                                                                             | build output                                            |
| AC8  | The home page is a Server Component shell; client JavaScript of the home route is lower than the baseline                                                                | bundle analyzer                                         |
| AC9  | Strict mode is on; `no-explicit-any` is an error for new code; `http.util.ts` throws a typed error                                                                       | lint, test                                              |
| AC10 | The request client, the hooks and the form schemas have unit tests; billing has component tests                                                                          | `pnpm test:run`                                         |
| AC11 | The documents (`docs/`) are written from the real code, numbered, and registered in an index                                                                             | review                                                  |
| AC12 | Billing F1 to F4 are done on the new base and released with the backend                                                                                                  | owner checks M3 to M5 of the billing spec               |
| AC13 | The socket asks for a new ticket at every connection and reconnects after a network drop                                                                                 | test with a fake socket, manual check                   |
| AC14 | A missing required environment variable stops the start; a failed request is an error for TanStack Query (`isError`, `onError`)                                          | test                                                    |
| AC15 | Every file of `components/ui` equals the registry apart from a documented list; no custom code inside a generated file                                                   | `shadcn add <name> --dry-run --diff` for each component |
| AC16 | Query parameters never throw, never erase unknown parameters, and the address is rewritten only by a user action                                                         | test of the hook                                        |
| AC17 | A `returnUrl` that is not a path of the same origin is ignored (`//evil.example`, `https://evil.example`, `/\\evil.example`, `javascript:`)                              | unit test                                               |
| AC18 | The decision D9 is written and applied; the cookie flags are checked in a response of the deployed system                                                                | owner check                                             |
| AC19 | `pnpm audit --prod` runs in CI; the image build is pinned                                                                                                                | CI run, `Dockerfile`                                    |
| AC20 | Dependencies are at the latest minor; every major that is not taken has a written reason; `engines` and `packageManager` are set                                         | `pnpm outdated`, `package.json`                         |

---

## 8. Order of Work

8.1. The same order as the backend refactor: **the base first, then the slices**. Each step is a requirements, design and tasks round that the owner approves.

8.2. **Base review (before any fix).** Read line by line and compare with the documents, the backend contract, the official practice, security and user experience: (a) application setup (`next.config.ts`, root layout, providers, `proxy.ts`, environment, Docker); (b) the request layer (`http.util.ts`, `api-config.ts`, `api-requests`, `queries`, `types`, `validations`) with the backend contract documents and DTOs; (c) session, stores and hooks; (d) the shared UI (`components/ui` against the registry, `components/form`, `components/app`, `layout`, `loading`, `pagination`); (e) constants and i18n. This closes the gaps of sections 3.3 and 3.4 of [audit.md](./audit.md) that belong to the base.

8.3. **Base fixes with tests**, in this order: gates (CI, test runner, hooks), request layer (F6, F20, F21, F23), session (F1, F24), security (F2, F37, F38), shared UI (F32 to F36), then the documents of the base (AC11).

8.4. **Slices, one at a time, each with tests**: billing first (AC12), then authentication and account, practice, mock test, voice rooms, home. Before a slice, the pages of that slice are read line by line and compared with the documents, the backend module and the guidelines (audit.md, 3.3). The findings are added to [audit.md](./audit.md).

8.5. The documents (AC11) are written along the way, from the code that exists.
