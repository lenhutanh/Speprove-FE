# Documentation Layout and Master Index

## 1. Overview

This document is the master directory map and index for **Speprove Frontend (`speprove-fe`)**. The layout mirrors `speprove-be/docs/` across numbered domains (`01-introduction` to `09-operations-and-performance`).

Sections marked **Planned** will be written incrementally from real code as each foundation branch is implemented.

```text
speprove-fe/docs/
├── layout-and-index.md                 # This master index
├── docs-update-guidelines.md           # Documentation rules (numbering, precision, sync)
├── UI_GUIDELINES.md                    # UI & styling rules (existing)
├── assets/                             # UI reference screenshots
├── specs/                              # Feature & refactor specs (requirements, design, tasks)
│   ├── foundation/                     # 7-branch FE foundation (request, security, shell, hooks, UI)
│   ├── billing/                        # First feature slice: billing layout, contract sync, socket modal
│   └── practice-assessment/            # Practice and mock test slice, new attempt contract, final failures
├── 01-introduction/
│   └── 01-system-overview.md           # Current tech stack, folder tree, scripts (existing)
├── 02-getting-started/                 # (Planned) Local env, scripts
├── 03-architecture/
│   ├── 01-request-layer-and-errors.md  # ApiError, http, QueryClient, Socket, env, URL params (Branch 3)
│   └── 02-rendering-and-metadata.md    # SSG root cause, error/loading boundaries, SEO, StrictMode (Branch 5)
├── 04-ui-and-design-system/
│   └── 01-components-and-shadcn.md      # 5-folder layout, cn, radix-ui, Carousel tabs, ConfirmDialog (Branch 7)
├── 05-forms-and-validation/
│   └── 01-forms-with-field-and-rhf.md   # 5 thin Field wrappers + direct Controller pattern (Branch 7)
├── 06-security-compliance/
│   └── 01-session-and-browser-security.md # Cookie auth, safe redirect, proxy D5, headers, CSP (Branch 4)
├── 07-testing/                         # (Planned) Vitest, RTL, MSW, vitest-axe; the rules for now: 08-development-guides/01-coding-standards.md, section 4
├── 08-development-guides/
│   └── 01-coding-standards.md          # Feature slice layout, constant-first types, UI/socket rules
└── 09-operations-and-performance/
    ├── 01-baseline.md                  # Build & Lighthouse baseline (Branch 2)
    └── 02-dependencies.md              # Minor updates & major upgrade decisions (Branch 2)
```

---

## 2. Quick Find Guide

| Topic                                                                       | Document                                                                                                                                                                 |
| :-------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Current project overview & folder tree**                                  | [01-introduction/01-system-overview.md](./01-introduction/01-system-overview.md)                                                                                         |
| **Request layer, ApiError, Socket, URL params**                             | [03-architecture/01-request-layer-and-errors.md](./03-architecture/01-request-layer-and-errors.md)                                                                       |
| **Rendering, boundaries, metadata & StrictMode**                            | [03-architecture/02-rendering-and-metadata.md](./03-architecture/02-rendering-and-metadata.md)                                                                           |
| **Practice and mock test slice (contract, failures, pronunciation limits)** | [08-development-guides/01-coding-standards.md](./08-development-guides/01-coding-standards.md), section 5 and [specs/practice-assessment/](./specs/practice-assessment/) |
| **Admin vocabulary screens**                                                | [specs/admin-vocabulary/](./specs/admin-vocabulary/)                                                                                                                     |
| **Prices (learner badge, mock test cost, admin page)**                      | Spec in `speprove-be/docs/specs/pricing/`; code in `features/billing/pricing.*`                                                                                          |
| **Credit packages (admin page, bonus label on the card)**                   | Spec in `speprove-be/docs/specs/admin-credit-package/` and `speprove-fe/docs/specs/admin-credit-package/`; code in `features/billing/credit-package.*`                   |
| **Admin accounts, groups and permissions**                                  | Spec in `speprove-be/docs/specs/admin-access/` and [specs/admin-access/](./specs/admin-access/); code in `features/account/`                                             |
| **Admin payments**                                                          | Spec in `speprove-be/docs/specs/admin-payment/`; code in `features/billing/`                                                                                             |
| **Admin dashboard**                                                         | Spec in `speprove-be/docs/specs/admin-dashboard/`; code in `features/analytics/`                                                                                         |
| **UI components, shadcn & layout structure**                                | [04-ui-and-design-system/01-components-and-shadcn.md](./04-ui-and-design-system/01-components-and-shadcn.md)                                                             |
| **Forms & validation (`Field` + RHF)**                                      | [05-forms-and-validation/01-forms-with-field-and-rhf.md](./05-forms-and-validation/01-forms-with-field-and-rhf.md)                                                       |
| **Session, redirects, headers & CSP security**                              | [06-security-compliance/01-session-and-browser-security.md](./06-security-compliance/01-session-and-browser-security.md)                                                 |
| **Performance & bundle baseline**                                           | [09-operations-and-performance/01-baseline.md](./09-operations-and-performance/01-baseline.md)                                                                           |
| **Dependency & major upgrade decisions**                                    | [09-operations-and-performance/02-dependencies.md](./09-operations-and-performance/02-dependencies.md)                                                                   |
| **UI & styling guidelines**                                                 | [UI_GUIDELINES.md](./UI_GUIDELINES.md)                                                                                                                                   |
| **Documentation rules**                                                     | [docs-update-guidelines.md](./docs-update-guidelines.md)                                                                                                                 |
| **Agent rules, commands, and workflow**                                     | [AGENTS.md](../AGENTS.md)                                                                                                                                                |
| **Backend integration contracts & business logic**                          | `../speprove-be/docs/layout-and-index.md`                                                                                                                                |
