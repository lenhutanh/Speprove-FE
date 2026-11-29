# Performance and Bundle Baseline

> Recorded on `ci/quality-gates` (2026-11-29) before any application-code refactor.
> Next.js `16.4.6` (`next build --webpack`), React `19.3.1`, Node `24`.

---

## 1. Build and Route Table

Measured from a clean `rm -rf .next && pnpm build`:

- **Compile:** `17.5s`
- **TypeScript (`next build`):** `7.6s`
- **Static page generation (16/16):** `720ms`
- **Route classification:**
  - **Static (`○`):** `/_not-found`, `/icon.svg`
  - **SSG (`●`):** `/vi/auth/callback`, `/vi/mock-test`
  - **Dynamic (`ƒ`):** `/[locale]`, `/[locale]/[...rest]`, `/[locale]/account`, `/[locale]/forecast`, `/[locale]/forecast/[forecastSlug]`, `/[locale]/forecast/[forecastSlug]/[topicSlug]`, `/[locale]/forecast/[forecastSlug]/category/[categorySlug]`, `/[locale]/forecast/[forecastSlug]/practice/[questionId]`, `/[locale]/forgot-password`, `/[locale]/login`, `/[locale]/mock-test/[speakingSessionId]`, `/[locale]/mock-test/[speakingSessionId]/result`, `/[locale]/payment`, `/[locale]/register`, `/[locale]/reset-password`, `/[locale]/verify-otp`, `/[locale]/voice-rooms`, `/[locale]/voice-rooms/[id]`, `/api/health`

---

## 2. Measurement Method

### 2.1. Bundle Analyzer (`@next/bundle-analyzer`)

1. Run `ANALYZE=true pnpm build` (after wiring `withBundleAnalyzer` in `next.config.ts` or via a one-off env wrapper).
2. Record First Load JS / chunk sizes for the key routes: `/[locale]` (home), `/[locale]/forecast`, `/[locale]/payment`, `/[locale]/voice-rooms/[id]`.

### 2.2. Lighthouse (Owner Check FE-M6)

1. Start the production server locally: `pnpm build && pnpm start`.
2. Run Lighthouse (Desktop and Mobile, Incognito, throttling enabled) against:
   - Home page (`/vi`)
   - Forecast list (`/vi/forecast`)
   - Payment page (`/vi/payment`)
3. Record Performance, Accessibility, Best Practices, and SEO scores below once measured:

| Route          | Performance | Accessibility | Best Practices | SEO     | Status            |
| :------------- | :---------- | :------------ | :------------- | :------ | :---------------- |
| `/vi`          | pending     | pending       | pending        | pending | Owner run (FE-M6) |
| `/vi/forecast` | pending     | pending       | pending        | pending | Owner run (FE-M6) |
| `/vi/payment`  | pending     | pending       | pending        | pending | Owner run (FE-M6) |
