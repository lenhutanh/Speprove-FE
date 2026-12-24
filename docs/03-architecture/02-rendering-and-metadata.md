# Rendering, App Shell & Metadata

## 1. Static vs Dynamic Rendering Root Cause (F46)

- **Root cause found:** `Header` ([header.tsx](../../src/components/layout/header/header.tsx)) was a Server Component rendering `next-intl`'s `<Link>` inside sub-layouts (`(home)/layout.tsx`, `(auth)/layout.tsx`, `forecast/layout.tsx`, `account/layout.tsx`, `payment/layout.tsx`, `voice-rooms/layout.tsx`). Because Next.js App Router renders parent and child layouts in parallel, child layouts evaluated `<Link>` outside `LocaleLayout`'s `setRequestLocale(locale)` execution, causing `next-intl` to fall back to request headers and force 10+ routes to `ƒ (Dynamic)`.
- **Resolution:** Marked `Header` as `'use client'` (all its interactive children were already Client Components). The routes of `(home)`, `(auth)` and `/auth/callback` prerender as `● (SSG)`.
- **Dynamic on purpose:** the routes of `(app)` (`/forecast`, `/mock-test`, `/voice-rooms`, `/payment`, `/account`) read the session cookie in [`(app)/layout.tsx`](../../src/app/%5Blocale%5D/%28app%29/layout.tsx) to choose the learner frame or the guest frame in the first paint. Rendered statically, a signed-in learner would see the guest header first and the page would jump by the width of the sidebar. Their data is loaded in the browser either way.

## 2. Error & Not-Found Boundaries (AC4)

- **Shared page:** the 404, error, offline and ended-session pages all render [`RoadClosed`](../../src/components/shared/road-closed.tsx) (title, one sentence, one action, optional note). It uses no provider, so `global-error.tsx` can use it too.
- **Boundaries:** [`src/app/[locale]/error.tsx`](../../src/app/%5Blocale%5D/error.tsx) (a page fails, `LocaleLayout` stays), [`src/app/global-error.tsx`](../../src/app/global-error.tsx) (the root layout fails) and [`src/app/[locale]/not-found.tsx`](../../src/app/%5Blocale%5D/not-found.tsx) (404). They offer a reload and show only the error code (`digest`); the technical message goes to the log.
- **No network:** `error.tsx` and `SessionGate` show [`OfflinePage`](../../src/components/shared/offline-page.tsx) instead when the browser is offline.
- **Skeletons:** Dynamic data views render their own targeted skeletons during API loading instead of full-page route `loading.tsx` overrides.

## 3. Metadata, SEO & Open Graph (AC7)

- **Root metadata:** Defined in [`src/app/[locale]/layout.tsx`](../../src/app/%5Blocale%5D/layout.tsx) with `metadataBase` from `envConfig.NEXT_PUBLIC_URL`, `%s | Speprove` title template, and Open Graph defaults.
- **Public route metadata:** Exported on `(home)/page.tsx`, `forecast/layout.tsx`, `mock-test/layout.tsx`, and `voice-rooms/layout.tsx`.
- **Crawl & social assets:** [`src/app/robots.ts`](../../src/app/robots.ts), [`src/app/sitemap.ts`](../../src/app/sitemap.ts), and [`src/app/opengraph-image.tsx`](../../src/app/opengraph-image.tsx).

## 4. React Strict Mode, Build & Home Shell (AC8, AC9)

- `reactStrictMode: true` is enabled in [`next.config.ts`](../../next.config.ts).
- `dev` and `build` scripts keep `--webpack` because Next.js 16 Turbopack fails to resolve pnpm-symlinked packages (`radix-ui`, `@livekit/components-react`, `@hookform/resolvers/zod`) on this workspace.
- [`(home)/page.tsx`](../../src/app/%5Blocale%5D/%28home%29/page.tsx) and most of its sections are Server Components. Only the start button (guest or learner), the scoring demo and the prices, which are read from the API, run in the browser.
- `SocketProvider` cleanup is verified StrictMode-safe. A voice room is joined by a query (`useRoomEntryQuery`), so a second mount causes no second join.
