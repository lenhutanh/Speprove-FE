# Dependency Management and Major Upgrade Decisions

> Recorded on `ci/quality-gates` (2026-11-29). `pnpm audit --prod` passes with **0 known vulnerabilities**.

---

## 1. Minor Updates Applied in Branch 2

- `react` `19.2.3` -> `19.3.1`, `react-dom` `19.2.3` -> `19.3.1`
- `@types/react` `19.3.0` -> `19.3.3`
- `next-intl` `4.15.3` -> `4.16.2`
- `@tanstack/react-query` `5.108.2` -> `5.108.4`, `@tanstack/eslint-plugin-query` `5.108.2` -> `5.108.4`
- `eslint-config-prettier` `10.1.8` -> `10.1.9`
- `prettier-plugin-tailwindcss` `0.7.4` -> `0.8.1`
- `@types/node` `20.19.43` -> `24.19.4` (aligned with Node `24` in `.nvmrc` and `Dockerfile`)

---

## 2. Major Version Decision Table

| Package               | Current   | Latest    | Decision                          | Reason                                                                                                          |
| :-------------------- | :-------- | :-------- | :-------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| `@hookform/resolvers` | `5.9.2`   | `7.0.9`   | **Take later** (Branch 7 / forms) | Major API changes across two major versions; defer until forms migration (`Field` + `Controller`)               |
| `@types/node`         | `24.19.4` | `26.6.11` | **Hold at 24.x**                  | Runtime in `.nvmrc` and `Dockerfile` is Node `24`; `@types/node` must match runtime                             |
| `eslint`              | `9.39.5`  | `10.16.0` | **Take later**                    | `eslint-config-next@16.4.6` and `@tanstack/eslint-plugin-query` target ESLint 9; wait for plugin peer alignment |
| `framer-motion`       | `12.43.0` | `14.14.0` | **Take later** (after UI slices)  | Two major versions ahead; verify animation APIs on home/practice pages before upgrading                         |
| `lint-staged`         | `16.4.0`  | `17.6.2`  | **Take later**                    | Current hook works cleanly; no bug or security advisory                                                         |
| `lucide-react`        | `0.562.0` | `1.82.0`  | **Take later** (Branch 7)         | 1.x may rename/drop icons; audit icon imports when updating `components/ui`                                     |
| `react-day-picker`    | `9.14.0`  | `10.0.2`  | **Take later** (Branch 7)         | Tied to shadcn `calendar.tsx`; upgrade together with `shadcn add calendar`                                      |
| `typescript`          | `5.9.3`   | `7.0.2`   | **Hold at 5.9.x**                 | Wait for Next.js `16.x` / `eslint-config-next` official TypeScript 7 support                                    |

---

## 3. Temporary Overrides

| Override                  | Value     | Reason                                                                                                                                                                   | Remove when                                     |
| :------------------------ | :-------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- |
| `engine.io-client` > `ws` | `^8.23.0` | [GHSA-37g9-w4hg-h9qr](https://github.com/advisories/GHSA-37g9-w4hg-h9qr) (high): `engine.io-client@6.6.8` pins `ws` to `~8.21.0`, which fails `pnpm audit --prod` in CI. | `engine.io-client` accepts `ws` 8.23.0 or later |
