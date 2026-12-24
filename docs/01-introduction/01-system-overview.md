# Speprove-FE - Project Overview

An overview of the **Speprove-FE** frontend, built with Next.js and the modern React ecosystem.

## 🛠 Tech Stack

- **Framework:** Next.js (App Router)
- **Library:** React & React DOM
- **Styling:** Tailwind CSS v4, `clsx`, `tailwind-merge`
- **UI components:**
  - Radix UI (primitives)
  - Base UI
  - shadcn (component setup in `components.json`)
  - Framer Motion & `tw-animate-css` (animations)
- **State management:**
  - Zustand (global state)
  - TanStack React Query v5 (data fetching & server state)
- **Forms & validation:** React Hook Form with Zod
- **i18n:** next-intl
- **Realtime:** Socket.io client, LiveKit (`@livekit/components-react`) for voice rooms
- **Other:**
  - `lucide-react` (icons)
  - `date-fns`, `react-day-picker` (dates)
  - `sonner` (toast notifications)
  - `recordrtc` (audio/video recording)

## 📁 Project Structure

The project follows the Next.js App Router layout with a modular structure:

```text
speprove-fe/
├── public/                 # Static assets
├── src/
│   ├── api-requests/          # Request functions per domain (use apiClient)
│   ├── app/                   # App Router: root layout, SEO files, api/health
│   │   └── [locale]/          # Route groups: (home), (auth), (app) = learner frame, (workspace) = full screen; admin, auth
│   ├── assets/                # Images imported in code
│   ├── components/
│   │   ├── form/              # Field + React Hook Form wrappers
│   │   ├── layout/            # App shell (sidebar, bottom bar, account menu), header, footer, container, breadcrumb
│   │   ├── providers/         # Root client providers
│   │   ├── shared/            # App-level shared components
│   │   └── ui/                # shadcn/ui primitives
│   ├── config/                # env.ts (Zod-validated environment)
│   ├── constants/             # Constants, error codes, socket events
│   ├── features/              # Feature slices: account, billing, forecast, notification, practice, question-bank, vocabulary, voice
│   ├── hooks/                 # Shared React hooks
│   ├── i18n/                  # next-intl routing and navigation
│   ├── lib/                   # apiClient, ApiError, logger, auth events
│   ├── messages/              # vi.json
│   ├── queries/               # React Query hooks and key factories
│   ├── routes/                # Route path definitions
│   ├── store/                 # Zustand stores
│   ├── testing/               # Vitest setup and MSW server
│   ├── types/                 # TypeScript types
│   ├── utils/                 # Pure helpers
│   ├── validations/           # Zod schemas
│   └── proxy.ts               # Locale middleware and route guard
├── .husky/                 # Git hooks (pre-commit, commit-msg)
├── .env, .env.example      # Environment variables
├── package.json            # Dependencies and scripts
├── next.config.ts          # Next.js config
└── eslint.config.mjs       # ESLint config
```

## 📜 Main `package.json` scripts

- `pnpm dev`: run the dev server on port 3000 (webpack).
- `pnpm build`: build for production.
- `pnpm start`: run the production server after a build.
- `pnpm lint`: check the code with ESLint.
- `pnpm format`: format the code with Prettier.
- `pnpm type-check`: check TypeScript errors without building.
- `pnpm test:run`: run the tests once.

## 💡 Basic flow

1. **Routing:** users visit the routes defined in `src/app/[locale]`. `src/proxy.ts` handles the locale and redirects users who are not logged in away from private pages.
2. **Data fetching:** components call hooks from `src/queries` (React Query), which call functions in `src/api-requests` to fetch data from the API server.
3. **State management:** local or global UI data (such as user info) is managed with Zustand (in `src/store`).
4. **Validation:** forms are validated with Zod (in `src/validations`) before the API is called.
