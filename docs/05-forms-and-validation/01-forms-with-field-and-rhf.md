# Forms & Validation (`ui/field` + React Hook Form)

> Updated on `refactor/shared-ui` (Branch 7).

## 1. Architecture

Forms use `react-hook-form` (`useForm` + `zodResolver`) directly with five thin wrappers in `src/components/form/` built on shadcn `ui/field` and `ui/input-group`:

| Export              | Underlying UI                                              | Use Case                                                                                                                                         |
| :------------------ | :--------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| `Form`              | `<FormProvider>` + `<form noValidate>`                     | Wraps forms, runs `form.handleSubmit`, and maps `ApiError.errors` to `form.setError` (or shows `toast.error` when no field errors are returned). |
| `FormInput`         | `Controller` + `Field` + `Input` / `InputGroup`            | Text, email, and number inputs (with optional `prefixIcon` / `suffixIcon`). Pass `control={form.control}` for full `name` type inference.        |
| `FormPasswordInput` | `Controller` + `Field` + `InputGroup` + `InputGroupButton` | Password and PIN inputs with accessible Show/Hide toggle (`aria-label`). Pass `control={form.control}`.                                          |
| `FormTextarea`      | `Controller` + `Field` + `Textarea`                        | Multi-line text fields. Pass `control={form.control}`.                                                                                           |
| `FormSelect`        | `Controller` + `Field` + `Select`                          | Select dropdowns (supports `valueAsNumber` for numeric enum options). Pass `control={form.control}`.                                             |

A screen that must keep an error in view passes `describeError` to `Form`. It gets the `ApiError` and returns the text for an alert above the fields, in place of the toast. The backend answers in English, so the sign-in pages map error codes to Vietnamese texts (`(auth)/_components/describe-error.ts`).

---

## 2. Direct `Controller` + `Field` Pattern

One-off or specialized controls (`InputOTP`, `Checkbox`, `Switch`, `ProfileAvatarField`) are **not** wrapped in `src/components/form/`. Instead, render them directly with `Controller` + `Field` / `FieldLabel` / `FieldError` inside the feature component.
