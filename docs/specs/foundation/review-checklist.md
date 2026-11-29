# FE Foundation: Review Checklist

> Part of the [requirements](./requirements.md); the results go to [audit.md](./audit.md). Purpose: one list of every area of the frontend, so that nothing is left out. An area is closed only when each item was **read or measured**, compared with a **current official source**, and the result (conforms, gap with a finding id, or unverified) is written in [audit.md](./audit.md).
> States: **Done** (read and compared), **Partial** (some files or some sources), **Open** (not started).
> Sources are the documents of the versions in `package.json` (Next.js 16.4.6 in `node_modules/next/dist/docs/`, React 19, TanStack Query v5, Zod 4, next-intl 4, Tailwind 4, shadcn CLI 4) and the standards named in each row. A source that was not opened is said so in the finding.

---

## 1. Setup, Dependencies and Delivery

| #   | Area                          | What is checked                                                                                         | Sources                                                                                         | State   | Findings      |
| :-- | :---------------------------- | :------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------- | :------ | :------------ |
| 1   | Application setup             | `next.config.ts`, root layout, providers, `proxy.ts`, environment variables, bundler flags, strict mode | Next `production-checklist`, `reactStrictMode`, `upgrading/version-16`, `environment-variables` | Partial | F11, F21, F41 |
| 2   | Dependencies and supply chain | outdated, audit, lockfile, `engines`, `packageManager`, unused packages, licenses                       | `pnpm outdated`, `pnpm audit`, npm registry                                                     | Partial | F45           |
| 3   | Build, image and deployment   | Dockerfile, standalone output, runtime or build-time variables, health check, headers at the edge       | Next `deploying`, Docker best practices                                                         | Partial | F40           |
| 4   | Quality gates                 | tests, CI, hooks, commit rules, coverage, lint rules                                                    | Next `production-checklist`, backend gates                                                      | Partial | F7, F17, F18  |

## 2. Rendering, Data and State

| #   | Area                         | What is checked                                                                                                        | Sources                                                              | State   | Findings          |
| :-- | :--------------------------- | :--------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------- | :------ | :---------------- |
| 5   | Server and Client Components | where `'use client'` starts, page shells, Suspense for request-time APIs                                               | Next `server-and-client-components`, `production-checklist`          | Partial | F8                |
| 6   | Data fetching and caching    | server fetch, TanStack defaults, query keys, invalidation, optimistic updates, hydration, request waterfalls           | Next `fetching-data`, `caching`; TanStack Query v5 documents         | Partial | F10, F29          |
| 7   | State                        | what is in Zustand, `localStorage`, `sessionStorage`; duplicates of server state                                       | TanStack Query and Zustand documents                                 | Partial | F1, F4, F24, F31  |
| 8   | Request layer and contract   | error model, timeouts, retries, path encoding, types and validations against the backend DTOs and schemas, error codes | TanStack `query-functions`; backend `docs/08-integration-contracts/` | Partial | F6, F23, F28, F44 |
| 9   | Realtime                     | socket auth and reconnection, events used by each screen, polling left beside the socket                               | Socket.IO client source and documents                                | Partial | F20               |

## 3. Security and Privacy

| #   | Area                           | What is checked                                                                                                       | Sources                                                       | State   | Findings         |
| :-- | :----------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------ | :------ | :--------------- |
| 10  | Session and authentication     | cookie flags, refresh, logout, OAuth flow, route guards, `returnUrl`, CSRF                                            | Next `authentication`, `proxy`; OWASP ASVS and cheat sheets   | Partial | F1, F3, F37, F38 |
| 11  | Injection and browser security | XSS sinks, `target=_blank`, CSP and headers, clickjacking, third-party scripts, Subresource Integrity, `x-powered-by` | Next `content-security-policy`; OWASP Top 10 and cheat sheets | Partial | F2, 2.3.1        |
| 12  | Secrets and data exposure      | `NEXT_PUBLIC_*`, tracked files, logs, PII in storage and console                                                      | Next `environment-variables`                                  | Partial | F15, F39         |
| 13  | Uploads and media              | file checks, microphone permission, blob URLs, tokens of rooms                                                        | OWASP file upload cheat sheet; MDN media APIs                 | Open    | F25, F39         |
| 14  | Privacy                        | what is stored and sent, cookie notice, retention, third parties                                                      | the privacy documents of the product                          | Open    | none yet         |

## 4. UI, UX and Accessibility

| #   | Area            | What is checked                                                                                                                        | Sources                                                                                                         | State   | Findings                     |
| :-- | :-------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- | :------ | :--------------------------- |
| 15  | Design system   | tokens, dark mode, Tailwind v4 usage, shadcn components against the registry, custom components, the project's own `UI_GUIDELINES.md`  | shadcn CLI and documents; Tailwind v4 documents                                                                 | Partial | F14, F32, F33, F34, F35, F42 |
| 16  | Forms           | validation, server error mapping, messages, rules equal to the backend, focus and error summary                                        | shadcn `Field` and React Hook Form guide; Zod 4                                                                 | Open    | F34                          |
| 17  | Accessibility   | names, roles, keyboard, focus order and visible focus, contrast, motion, live regions, labels, target size                             | WCAG 2.2 AA; ARIA authoring practices; axe                                                                      | Partial | F43                          |
| 18  | UX of the flows | sign-in and sign-up, practice, mock test, payment, voice room; loading, empty and error states; feedback; mobile; recovery from errors | `UI_GUIDELINES.md` section 10; usability heuristics; the screenshots in `docs/assets`; a run of the application | Open    | none yet                     |
| 19  | Texts and i18n  | hard-coded strings, `next-intl` use, date and number formats, messages of errors                                                       | next-intl documents                                                                                             | Partial | F12, F27, D7                 |

## 5. Performance, Discovery and Operations

| #   | Area                       | What is checked                                                                                                 | Sources                                                                             | State   | Findings           |
| :-- | :------------------------- | :-------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- | :------ | :----------------- |
| 20  | Performance                | Core Web Vitals, bundle size by route, images, fonts, code splitting of LiveKit and RecordRTC, third-party cost | Next `production-checklist`, `useReportWebVitals`, `@next/bundle-analyzer`; web.dev | Open    | F8, F19            |
| 21  | Metadata and SEO           | titles, descriptions, Open Graph, `robots`, `sitemap`, canonical addresses, structured data                     | Next `metadata-and-og-images`                                                       | Open    | F9                 |
| 22  | Errors and observability   | `error.tsx`, `loading.tsx`, `global-error.tsx`, `not-found`, client error reporting, Web Vitals reporting       | Next `error-handling`, `instrumentation-client`                                     | Open    | F5, F15            |
| 23  | Browser support            | Safari and mobile microphone, autoplay rules, `browserslist`, features without fallback                         | MDN compatibility tables                                                            | Open    | none yet           |
| 24  | Code quality and documents | file size, naming, duplication, dead code, comments, the documents against the code                             | `UI_GUIDELINES.md`, `README.md`, `AGENTS.md`, `docs/architecture/overview.md`       | Partial | F13, F16, F31, F41 |

---

## 6. How an Area Is Closed

6.1. Read the files of the area line by line, or run the tool (CLI diff, `pnpm audit`, Lighthouse, axe). 6.2. Open the current official source and quote it; if it cannot be opened, write **unverified** and do not use it as a reason. 6.3. Write each result in `audit.md` with the evidence (file and line) and a severity. 6.4. When the pages of a slice are read, the rows 5 to 24 are updated for that slice. 6.5. The base is closed when the rows 1 to 12, 15, 16, 19 and 24 are **Done**; the rows 13, 14, 17, 18, 20, 21, 22 and 23 need the running application and are closed in the slice work and the baseline (AC3).
