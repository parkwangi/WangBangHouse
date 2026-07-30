---
name: composing-react-hook-forms
description: React Hook Form composition discipline. Use whenever you write, modify, or review a form built with react-hook-form in this repo — any component using useForm, Controller, useController, useWatch, useFormState, useFieldArray, FormProvider, or zodResolver. Trigger even when the user does not mention re-renders or performance.
---

# React Hook Form Discipline

RHF is **subscription-based** and **uncontrolled-first**. The component that _reads_ form state — `useWatch`, `useController`, `useFormState`, `watch` — re-renders when that state changes. Everything below follows from one fact: **re-render cost is set by _where you read_, not by how big the form is.** A 3600-line form re-renders as one unit only because every read sits at its top. Split it, push each read down to the smallest component that needs it, and a keystroke re-renders one field.

This skill is an internal checklist. Apply it silently while writing code. Produce the correct version directly; do not narrate the decision tree unless the user asks.

## Why this matters

The anti-pattern this skill exists to prevent is the **monolithic form**: a single 1000–3600-line component with one `useForm`, a dozen-plus `useWatch` calls, and dozens of `<Controller>` blocks in one tree. The disease is not the hook choice — such forms already avoid `watch()` and use `useWatch`. It is **the right hook in the wrong place**: a `useWatch` at the root of a monolith re-renders every field on every keystroke, so the isolation the hook was designed for buys nothing.

React Compiler (on in this repo) does **not** save you here. A subscribing hook re-renders its host component when its subscription fires; memoization cannot prevent the component that owns the subscription from re-rendering. The only fix is to move the subscription into a smaller component.

## Rule 1 — Compose: one form, many module-scope subcomponents

The form root owns `useForm`, wraps the tree in `<FormProvider {...form}>`, and renders **section subcomponents**. Each section reaches the form through `useFormContext` — never through props.

```tsx
// ✅ root: owns useForm, provides context, renders sections — NO subscriptions here
export function EditToolingForm({ tooling }: EditToolingFormProps) {
  const [state, formAction, isPending] = useActionState(editToolingAction, {});
  const form = useForm({
    resolver: zodResolver(editToolingFormSchema),
    defaultValues: merge(
      { equipmentCode: tooling.equipmentCode /* ... */ } satisfies z.input<
        typeof editToolingFormSchema
      >,
      state.fields ?? {},
    ),
  });

  return (
    <FormProvider {...form}>
      <form action={formAction} onSubmit={handleFormSubmit(form, formAction)}>
        <IdentitySection />
        <DimensionsSection />
        <MaintenanceSection />
        <SubmitSection isPending={isPending} />
      </form>
    </FormProvider>
  );
}

// ✅ section: reads the form from context, lives at module scope
function DimensionsSection() {
  const { control } = useFormContext<EditToolingFormInput>();
  // ...fields for this section only
}
```

Two hard rules that follow:

- **Compose through context, not props.** Sections and rows read the form via `useFormContext<T>()` — never thread `control`, `register`, `form`, or per-field values between components. This is the project default and matches every already-split form in the repo (control-prop drilling across components: zero occurrences today). The **one exception is the shared field primitive** (Rule 3): it takes `control` as a prop so `name`/`field` types infer from `Control<T>` — that is the shadcn `FormField` pattern, not drilling.

  ```tsx
  // 🔴 threading control/register through an intermediate section/row
  function CustomFieldRow({
    control,
  }: {
    control: Control<EditToolingFormInput>;
  }) {
    /* ... */
  }
  <CustomFieldRow control={form.control} />;

  // ✅ the row reaches the form itself
  function CustomFieldRow() {
    const { control } = useFormContext<EditToolingFormInput>();
  }
  ```

- **Sections and fields are module-scope components**, never functions defined inside the form or inline `renderX` helpers — a component defined inside another remounts every parent render. Module scope is also what makes leaf subscription possible.

## Rule 2 — Subscribe at the leaf, never at the root

`useWatch` / `useFormState` belong in the component that _uses_ the value. The same hook at the form root is the repo's signature bug.

```tsx
// 🔴 right hook, wrong place — every keystroke re-renders the whole form
export function EditToolingForm() {
  const width = useWatch({ control: form.control, name: 'sizeWidth' });
  const length = useWatch({ control: form.control, name: 'sizeLength' });
  // ...15 more useWatch at the top → all 74 fields re-render on each change
}

// ✅ the subscription lives where the value is used → only this section re-renders
function DimensionsSection() {
  const { control } = useFormContext<EditToolingFormInput>();
  const width = useWatch({ control, name: 'sizeWidth' });
  const length = useWatch({ control, name: 'sizeLength' });
  const area = width * length; // derive during render — see Rule 7
}
```

Same rule for form state: don't read `form.formState.isDirty` at the root (it subscribes the root to every change). Put it in a `SubmitSection` leaf via `useFormState({ control })`, so only the button re-renders as validity/dirty flips.

## Rule 3 — Wrap the field once; stop hand-wiring Controller

Controlled inputs get hand-wired with `<Controller>` at every field when there is no field abstraction. Build one small controlled-field component with `useController` (takes `control`, isolates its own re-render) and reuse it — RHF designed `useController` for exactly this. This is the one component that accepts `control` as a prop: passing `Control<T>` lets `name`/`field` infer their types with no per-call-site generic (the shadcn `FormField` pattern).

```tsx
// ✅ build once — replaces the repeated Controller + Field + Input + FieldError wiring
interface TextFieldProps<T extends FieldValues> extends ComponentProps<
  typeof Input
> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
}

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  required,
  ...inputProps
}: TextFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  return (
    <Field>
      <FieldLabel required={required} htmlFor={name}>
        {label}
      </FieldLabel>
      <Input
        id={name}
        {...field}
        {...inputProps}
        aria-invalid={fieldState.invalid}
      />
      <FieldErrors name={name} fieldError={fieldState.error} />
    </Field>
  );
}
```

Call site collapses to one line — passing `control` (from the section's `useFormContext`) makes `name` fully type-checked with no manual generic: `<TextField control={control} name="equipmentCode" label="Tooling ID" required />`.

This is the shadcn/ui `FormField` pattern (see Further reading). The home is the **web app's shared form components layer** (`apps/web/src/components/…`, above the route groups so both auth and main forms reach it) — **not** `@repo/ui`, which stays form-library-agnostic. Why: the primitives encode app submit-pipeline contracts (Rule 4) — see **ADR 0021**. A raw inline `<Controller>` is the fallback only for genuinely one-off inputs.

## Rule 4 — Merge the two error sources once, not per field

Because forms submit through server actions, each field has **two** error sources: client `fieldState.error` (zod resolver) and server `state.errors[name]` (the zod tree from `useActionState`). The anti-pattern hand-merges them in the JSX, repeated at every field:

```tsx
// 🔴 the same client + server merge, copy-pasted under every input
{
  state.errors?.equipmentCode && (
    <FieldError
      errors={state.errors.equipmentCode.errors.map((message) => ({ message }))}
    />
  );
}
{
  fieldState.invalid && <FieldError errors={[fieldState.error]} />;
}
```

Inject the server errors into RHF **once** at the root via `useForm({ errors })` — RHF's first-class channel for external/server errors — so every field renders a **single** source (`fieldState.error`). The only merge point is a **single shared mapper**, `toFieldErrors` in `~/utils/to-field-errors.ts` — schema-agnostic project glue imported like `handleFormSubmit` (Rule 5), **never redefined per form**:

```tsx
// ✅ root: import the shared mapper, inject alongside the resolver — the single merge point
import { toFieldErrors } from '~/utils/to-field-errors';

// ✅ shared glue: server error tree → RHF FieldErrors — defined ONCE in
//    ~/utils/to-field-errors.ts, schema-agnostic, imported by every form
export function toFieldErrors(errors: ServerErrorTree) {
  return Object.fromEntries(
    Object.entries(errors ?? {}).map(([name, node]) => [
      name,
      { type: 'server', message: node?.errors[0] },
    ]),
  );
}

const form = useForm({
  resolver: zodResolver(loginFormSchema),
  errors: toFieldErrors(state.errors),
  defaultValues: merge(
    { email: '', password: '' } satisfies z.input<typeof loginFormSchema>,
    state.fields ?? {},
  ),
});

// ✅ field: one source, no server branch
{
  fieldState.error && <FieldError errors={[fieldState.error]} />;
}
```

Use `useForm({ errors })`, **not** `form.setError`: a `setError` on a registered field is wiped the moment the resolver re-validates it, and `setError('root.serverError', …)` is for form-level errors only. The `errors` prop is reactive — it re-injects whenever `state` changes — and re-validation clears a field's server error exactly when the user edits and fixes it (the desired UX). Value re-seeding is already handled by the `defaultValues` merge with `state.fields`, so the form does not reset on the server round-trip.

Two consequences:

- **Sections need no `state` for errors.** After the root injection the server errors live in RHF, so sections read `fieldState.error` (or `useFormState`) through `useFormContext` — do not prop-drill `state` for the merge.
- **Keep a form-level fallback** for non-field messages: `{!state.success && !state.errors && !!state.message && <FieldError errors={[{ message: state.message }]} />}`. The flat `Object.entries` map covers single-level fields; nested trees (field arrays / objects) nest under `.properties` / `.items` — extend `toFieldErrors` **once** in the shared util when a form needs them, never re-map per form.

## Rule 5 — Validation and submit wiring (project glue)

- **Schema** comes from `@repo/validator/<domain>` — never define a zod schema beside the form. Type `defaultValues` with `satisfies z.input<typeof schema>`.
- **Resolver**: `resolver: zodResolver(schema)`.
- **Submit**: `onSubmit={handleFormSubmit(form, formAction)}` alongside `action={formAction}` (bridges RHF validation with the Next.js server action; see `~/utils/handle-form-submit.ts`).
- **Server errors**: inject via `useForm({ errors: toFieldErrors(state.errors) })` with the shared `~/utils/to-field-errors.ts` (Rule 4) — a peer of `handleFormSubmit`, imported, never redefined per form.
- **Transformed output**: if the zod schema `.transform()`s, pass the third `useForm` generic — `useForm<z.input<typeof schema>, unknown, z.output<typeof schema>>` — so `handleSubmit` receives the transformed type.

## Rule 6 — Field arrays: one row is one component

Give each row `key={field.id}` (the RHF-generated id, never the array index) and render each row as its own module-scope component that subscribes to its own row. A row component isolates its re-render and can hold its own hooks; an inline `.map(() => <Controller/>)` cannot.

## Rule 7 — Derive, don't mirror

Compute values from `useWatch` during render (`const area = width * length`). Never copy a watched value into `useState` + `useEffect` — that adds a render pass and a second source of truth. For an expensive derivation that must not recompute on every change, use `useWatch({ compute })` to return only the reduced value. (See the `avoiding-unnecessary-effects` skill.)

## Refactoring an existing monolith

Turning a 1000–3600-line form into this shape is a distinct task with its own ordering and traps. See **[splitting-monoliths.md](splitting-monoliths.md)** for the step-by-step playbook.

## Self-check before finishing

For every form component you wrote or touched:

1. The root owns `useForm` + `<FormProvider>` and has **no** `useWatch`/`watch`/`formState` read at the top.
2. Sections and rows reach the form via `useFormContext<T>()` — no `control`/`register`/`form`/per-field values drilled between them; only the shared field primitive takes `control` as a prop (Rule 3).
3. Every `useWatch`/`useFormState` sits in the smallest component that uses its value.
4. Sections, rows, and fields are module-scope components, not nested functions or `renderX` helpers.
5. Repeated controlled inputs go through a `useController` field component, not copy-pasted `<Controller>` blocks.
6. Server errors are injected once via `useForm({ errors })` using the **shared** `toFieldErrors` (imported from `~/utils`, not redefined per form); fields read only `fieldState.error`, with no per-field server branch.
7. Schema is imported from `@repo/validator`; submit uses `handleFormSubmit`.

If any check fails, rewrite before moving on.

## Further reading

Official:

- [Advanced Usage](https://react-hook-form.com/advanced-usage) — isolating re-renders, reusable controlled components.
- [`useController`](https://react-hook-form.com/docs/usecontroller), [`useWatch`](https://react-hook-form.com/docs/usewatch), [`useFormState`](https://react-hook-form.com/docs/useformstate), [`FormProvider`](https://react-hook-form.com/docs/formprovider).
- [`useForm` — `errors` prop](https://react-hook-form.com/docs/useform#errors) — the first-class channel for injecting external/server errors behind Rule 4; the `errors` object updates form state reactively so fields read a single source.

Community-proven:

- [shadcn/ui form pattern](https://ui.shadcn.com/docs/forms/react-hook-form) — the `FormField` / `useFormField` composition to model the field layer (Rule 3) on.
- [FormProvider performance discussion](https://github.com/orgs/react-hook-form/discussions/11186) — the caveat behind Rule 2: `FormProvider` is Context-based, so a subscription held _above_ your sections re-renders everything below it. Keep subscriptions at the leaf; `React.memo` a heavy section only if profiling shows it still re-renders too often.
- [Markus Oberlehner — react-hook-form with React 19, `useActionState` & the Next.js App Router](https://markus.oberlehner.net/blog/using-react-hook-form-with-react-19-use-action-state-and-next-js-15-app-router) — the reference behind Rule 4, matching this repo's stack: server errors are fed back through `useForm({ errors })` for a single-source field render.
- [Aurora Scharff — Implementing React Hook Form with Next.js Server Actions](https://aurorascharff.no/posts/implementing-react-hook-form-with-nextjs-14-server-actions/) — the standard write-up on pairing `zodResolver` client validation with server-action validation through `useActionState` (Rule 4 / Rule 5).
