# Splitting a Monolithic Form

Playbook for turning a 1000–3600-line single-component form into the composed shape from `SKILL.md`: a root that owns `useForm` + `<FormProvider>` and renders section subcomponents, each reading `useFormContext`.

Work **behavior-preserving and one section at a time**. Type-check and run the form's tests between every extraction; never move two sections in one step.

## Order of operations

1. **Draw the section boundaries first.** Group the fields as the user sees them (the accordion sections, card headers, or `<fieldset>`s already in the JSX). Each group becomes one module-scope component. Do not regroup by schema shape if it fights the visual layout — the layout is the natural seam.

2. **Wrap the root in `<FormProvider {...form}>` with zero other changes.** The single `useForm` stays at the root. Confirm the form still submits and validates. This step alone changes no behavior; it just makes context available.

3. **Extract one section.** Cut its JSX into a new module-scope component in the same feature folder. Inside it, replace `form.control` / `form.formState` with `const { control, formState } = useFormContext<TFormInput>()`. Move that section's `useWatch` calls down into the section — this is the whole point; each moved `useWatch` now re-renders only its section.

4. **Verify the extraction**, then repeat step 3 for the next section. One section per commit keeps the diff reviewable and the bisect clean.

5. **Introduce the field component** (`SKILL.md` Rule 3) once two or more sections repeat the same `Controller` + `Field` + `Input` + `FieldError` wiring. Migrate call sites to it as you touch each section — not in a separate sweep.

6. **Move `formState` reads out of the root** into a `SubmitSection` leaf using `useFormState({ control })`, so dirty/validity changes stop re-rendering the whole form.

7. **Field arrays** (`useFieldArray`) become a section that owns the array plus a row component per entry (`SKILL.md` Rule 6).

## Traps specific to this repo

- **Never change a field's `name` string.** RHF keys `register`/`Controller`/`defaultValues`/errors by `name`, and the server action reads the same names from `FormData`. Renaming during extraction silently breaks value binding, validation, and submission. Move the JSX; keep every `name` byte-identical.

- **Only the root calls `useForm`.** A section must never call `useForm` or accept `control` as a prop — it calls `useFormContext`. Two `useForm` instances = two disconnected forms. (The shared field primitive from `SKILL.md` Rule 3 is the one component that _does_ take `control` — for type inference, not to reach the form; it is not a section.)

- **Keep hidden inputs when moving Selects.** Controlled selects in this repo render `<input hidden {...field} />` next to the visible control so `new FormData(formElement)` picks up the value (submit reads the DOM, not RHF state — see `handle-form-submit.ts`). If you move a Select into a section, move its hidden input too, or the value drops from the payload.

- **Server errors are injected into RHF at the root, not routed to sections.** With `useForm({ errors })` (`SKILL.md` Rule 4) the server error tree is merged into RHF once at the root, so sections read `fieldState.error` / `useFormState` through `useFormContext` and need **no** `state` for the error merge — do not prop-drill `state` into sections and fields for errors.

- **`defaultValues` stays whole at the root.** The `merge({...} satisfies z.input<typeof schema>, state.fields ?? {})` block belongs to the single root `useForm`. Sections read values, they do not seed them.

- **Sections are form-private — never shared between create/edit twins (or desktop/mobile variants).** Twins start nearly identical, tempting you to lift common sections into one shared import. Don't — they diverge (read-only identity fields, different defaults, own server action), and a shared section forces every edit-only tweak through the create path. Divergence freedom wins over dedup; field primitives (Rule 3) are the shared layer, sections are not.

## Done when

- The root component is under a few hundred lines: `useForm`, `<FormProvider>`, a list of `<XSection />`, and `<SubmitSection />`.
- No `useWatch`/`useFormState` remains at the root.
- Every section is a module-scope component reading `useFormContext`.
- The form's existing tests pass and `pnpm check:types --filter=web` is clean.
