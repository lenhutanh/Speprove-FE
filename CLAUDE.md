# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Speprove frontend: a Next.js 16 (App Router, webpack) + React 19 + TypeScript + Tailwind 4 + shadcn app for an IELTS Speaking practice platform. It talks to the `speprove-be` REST API (`/api/v1`) and uses LiveKit for voice rooms. Package manager is pnpm.

The commands, conventions, UI workflow and edit boundaries are in AGENTS.md and must be followed:

@AGENTS.md

UI rules live in @docs/UI_GUIDELINES.md.

## Quick reference

- `pnpm dev` (port 3000), `pnpm build`, `pnpm lint`, `pnpm type-check`, `pnpm format`. There is no test script. E2E tests live in the separate `speprove-testing` repo.
- Routes live under `src/app/[locale]/` (next-intl; messages are in `src/messages`, routing in `src/i18n`). `src/proxy.ts` (Next 16's replacement for middleware) runs the next-intl middleware and guards routes. Its `publicPaths`/`privatePaths` lists decide which pages need login, so add new auth-protected pages there.
- A new API feature follows a fixed chain: `src/constants/api-config.ts` → `src/api-requests/*.api-request.ts` (using the `http` wrapper from `src/utils/http.util.ts`) → React Query hook in `src/queries/` → types in `src/types/` → Zod schemas in `src/validations/`.

## Docs

`docs/layout-and-index.md` is the master index (`docs/README.md` is the quick entry); documentation rules live in `docs/docs-update-guidelines.md`; the architecture overview is `docs/architecture/overview.md`. Business flows (AI scoring, payments, socket events) are documented in `speprove-be/docs/04-business-logic/`. Socket event names in `src/constants/constants.ts` must match the BE's `socket.constants.ts`.

## Workflow

For a new feature, or a change spanning several modules or both BE and FE, suggest the user run `/spec <feature-name>` before coding. Specs live in `docs/specs/<feature-name>/`; if one already exists for the task, read it first and continue from `tasks.md`. Small fixes need no spec. For mid-sized work, suggest plan mode.
