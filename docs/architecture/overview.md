# Speprove-FE - Project Overview

An overview of the **Speprove-FE** frontend, built with Next.js and the modern React ecosystem.

## 🛠 Tech Stack

- **Framework:** Next.js 16.1.1 (App Router)
- **Library:** React 19.2.3 & React DOM 19.2.3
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
├── public/                 # Static assets (images, fonts, ...)
├── src/                    # Application source
│   ├── api-requests/       # API call functions (built on the http wrapper)
│   ├── app/                # Next.js App Router (pages and layouts)
│   │   ├── [locale]/       # All routes live under the locale segment
│   │   │   ├── (auth)/     # Auth route group (login, register, ...)
│   │   │   ├── (home)/     # Home route group
│   │   │   ├── account/    # Profile, history, settings
│   │   │   ├── forecast/   # Forecasts and question practice
│   │   │   ├── mock-test/  # Mock tests
│   │   │   ├── payment/    # Payments
│   │   │   └── voice-rooms/ # Group speaking rooms
│   │   ├── globals.css     # Global CSS
│   │   └── layout.tsx      # Root layout
│   ├── assets/             # Images, icons and CSS imported in code
│   ├── components/         # Shared UI components (Button, Input, ...)
│   ├── constants/          # Constants, API config, static settings
│   ├── hooks/              # Custom React hooks
│   ├── i18n/               # next-intl routing and navigation helpers
│   ├── lib/                # Preconfigured third-party utilities
│   ├── messages/           # Translation messages
│   ├── queries/            # React Query hooks (useQuery, useMutation)
│   ├── routes/             # Route path definitions
│   ├── store/              # Zustand stores (global state)
│   ├── types/              # TypeScript interfaces and types
│   ├── utils/              # Helper functions
│   ├── validations/        # Zod schemas for form validation
│   ├── envConfig.ts        # Env variable config and validation
│   └── proxy.ts            # Next.js proxy: i18n middleware + auth route guard
├── .husky/                 # Git hooks (pre-commit, pre-push)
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

## 💡 Basic flow

1. **Routing:** users visit the routes defined in `src/app/[locale]`. `src/proxy.ts` handles the locale and redirects users who are not logged in away from private pages.
2. **Data fetching:** components call hooks from `src/queries` (React Query), which call functions in `src/api-requests` to fetch data from the API server.
3. **State management:** local or global UI data (such as user info) is managed with Zustand (in `src/store`).
4. **Validation:** forms are validated with Zod (in `src/validations`) before the API is called.
