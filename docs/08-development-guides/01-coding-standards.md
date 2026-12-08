# Coding Standards

Rules and conventions for writing code in `speprove-fe`.

---

## 1. Feature Slice Layout

1.1. Business modules live in `src/features/<module>/` (e.g., `src/features/billing/`).
1.2. Files inside a slice use flat role suffixes:

- `<entity>.api.ts`: HTTP calls via `apiClient`
- `<entity>.query.ts`: TanStack Query hooks using key factories from `@/queries/query-keys`
- `<entity>.type.ts`: TypeScript types and DTOs
- `<entity>.schema.ts`: Zod schemas
- `<entity>.constants.ts`: Domain constants
- `hooks/`: Slice-specific hooks (e.g., `use-payment-status.ts`)
- `components/`: Slice UI components and co-located `*.test.tsx` files

1.3. Do not create new `index.ts` barrel files; import the target file directly.
1.4. Cross-slice imports may only reference another slice's `*.type.ts` and `*.query.ts`, never its `components/` or internal helpers.

## 2. Constants and Types

2.1. **Define constants first, then derive types.** Do not write bare string-union types (`'pending' | 'success' | ...`) when a constant represents the domain values. Declare an `as const` object first and derive the union type from it:

```ts
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCESS: 'success',
  CANCELED: 'canceled',
  EXPIRED: 'expired',
} as const

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]
```

2.2. Do not use `any` (`@typescript-eslint/no-explicit-any` is an error); use `unknown` with narrowing or explicit interfaces.
2.3. All API types must match the backend contract (`id` instead of `_id`, `{ data, meta }` for paginated lists, ISO string timestamps such as `expiresAt: string`).

## 3. UI, Forms, and Accessibility

3.1. Use shared primitives from `@/components/ui` (`radix-ui`), `@/components/form` (`Field` + `Controller`), and `@/components/layout` (`Container`).
3.2. Every interactive element must use semantic `<button>` / `<Link>` with accessible labels; new or migrated components must pass `vitest-axe`.
3.3. Replace polling loops with Socket.io listeners (`useSocket()` + `SOCKET_EVENTS.*`) that update TanStack Query cache directly and refetch on socket reconnect and window focus.
