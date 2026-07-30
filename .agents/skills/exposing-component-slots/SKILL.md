---
name: exposing-component-slots
description: Slot composition discipline for React components. Use whenever you write, modify, or review a component that renders more than one styled element, whenever you are about to add a prop ending in `ClassName` (`buttonClassName`, `labelClassName`, `containerClassName`), or whenever you need to style the internals of a component you don't own. Applies to apps/* and packages/* alike.
---

# Slot Composition Discipline

A component exposes exactly one `className` per rendered part. When a caller needs to style a part, the answer is a **slot** — a named subcomponent stamped with `data-slot` — never a **prop tunnel** (`buttonClassName`, `labelClassName`, `iconClassName` forwarded to an inner element).

This is the shadcn convention this codebase follows: every primitive in `packages/ui` stamps `data-slot`, and styling flows either through composition or through `data-slot` CSS selectors. A prop tunnel is the escape hatch that breaks it — each one is a bespoke API that grows without bound, can't be targeted from CSS, and duplicates what a slot already provides.

Apply this silently while writing code. Produce the correct version directly; do not narrate the ladder unless the user asks.

## The decision ladder

When a component part needs to accept styling from outside, work down this ladder and stop at the first rung that fits. Never skip to a prop tunnel.

### 1. Compose — export the part as a slot subcomponent

The default. Split the part into its own component that takes `className` and children, and let the caller assemble the tree.

```tsx
// 🔴 Prop tunnel — bespoke API, one per part, grows forever
function Empty({ className, titleClassName, title, children }: Props) {
  return (
    <div className={cn('…', className)}>
      <h3 className={cn('…', titleClassName)}>{title}</h3>
      {children}
    </div>
  );
}

// ✅ Slots — each part owns one className, caller composes
function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="empty" className={cn('…', className)} {...props} />;
}
function EmptyTitle({ className, ...props }: React.ComponentProps<'h3'>) {
  return (
    <h3 data-slot="empty-title" className={cn('…', className)} {...props} />
  );
}
```

### 2. Parent styles structural children via `data-slot` selectors

When a parent must react to what's composed inside it (spacing, borders, group states) and rung 1 can't express it, target children through `data-slot` variants — canonical form first (see "Selector spelling" below):

```tsx
'has-data-[slot=empty-title]:gap-2';
'has-[[data-slot=input-group-control]:focus-visible]:border-primary'; // compound — no canonical form
```

Real examples: `packages/ui/src/components/base/input-group.tsx`, `packages/ui/src/components/base/field.tsx`.

### 3. Consumer reaches into internals — last resort

`**:data-[slot=x]:…` from app code into a component's internals is allowed only when the part is genuinely not exposed as a slot and exposing it isn't warranted. Prefer adding the slot subcomponent to `packages/ui` first.

### 4. Third-party boundary — the only prop-tunnel exception

A library whose API is itself a prop tunnel (e.g. `input-otp`'s `containerClassName`) may be wrapped as-is at the boundary. Do not re-export the tunnel further up: the wrapper exposes slots or plain `className`.

## Authoring mechanics

Every component (including each slot subcomponent) follows the shadcn shape:

- Root element stamps `data-slot="<kebab-case component name>"` (`EmptyTitle` → `empty-title`). Before inventing a name, grep for existing `data-slot` values to avoid collisions and match sibling naming.
- `className={cn(baseClasses, className)}` — caller's classes merge last.
- `{...props}` spread after `data-slot` and `className`, so callers can override neither accidentally.
- Variants go through `cva` + a `data-variant` attribute when other slots need to react to them, not through extra props.

## Selector spelling

ESLint (`better-tailwindcss/enforce-canonical-classes`) autofixes arbitrary-variant slot selectors to Tailwind v4 canonical variants. Write the canonical form directly — the compiled CSS is identical (verified: same targets, same specificity), and the arbitrary spelling just churns under `lint:fix`:

| Relationship        | Write this                        | Not this                        |
| ------------------- | --------------------------------- | ------------------------------- |
| any descendant      | `**:data-[slot=x]:mt-2`           | `[&_[data-slot=x]]:mt-2`        |
| direct child        | `*:data-[slot=x]:gap-2`           | `[&>[data-slot=x]]:gap-2`       |
| self contains       | `has-data-[slot=x]:p-2`           | `has-[[data-slot=x]]:p-2`       |
| group/peer contains | `group-has-data-[slot=x]:m-1`     | `group-has-[[data-slot=x]]:m-1` |
| inside ancestor     | `in-data-[slot=x]:bg-transparent` | `[[data-slot=x]_&]:…`           |

The arbitrary-variant form is correct only when no canonical shorthand exists — the linter leaves these untouched:

- compound pseudo: `has-[[data-slot=x]:focus-visible]:border-primary`
- child combinator inside `has`: `has-[>[data-slot=x]]:items-start`
- multi-hop descendant: `[&_[data-slot=x]_svg]:size-4`
- attribute conjunction: `[&_[data-slot=x][data-variant=icon]]:pb-1`

## The trap

`data-slot` selectors are stringly-typed. Renaming a slot silently breaks every selector consumer — no compiler error, the style just stops applying. Before renaming a `data-slot` value, grep for `slot=<name>]` — this matches both the canonical spelling (`data-[slot=x]`) and the arbitrary one (`[data-slot=x]`) — and update every hit.

This is also why the ladder is ordered: rung 1 is type-checked composition, rungs 2–3 trade type safety for reach. Take the trade only when composition can't express the relationship.

## Self-check before finishing

For every component you wrote or touched, silently confirm:

1. No new prop ending in `ClassName` was added (rung 4 boundary wrappers excepted).
2. Every new component stamps `data-slot` with its kebab-case name.
3. Caller `className` merges via `cn(base, className)` and `{...props}` spreads last.
4. Any `data-slot` selector you wrote targets a slot name that exists (grep `slot=<name>]`) and uses the canonical spelling unless the selector has no canonical form.
5. Any renamed `data-slot` value had all its selector consumers updated.

If any check fails, rewrite before moving on.
