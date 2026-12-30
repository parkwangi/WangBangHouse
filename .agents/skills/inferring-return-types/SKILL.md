---
name: inferring-return-types
description: Choose between inference, satisfies, as const and explicit TypeScript return types when writing or reviewing functions, async helpers and API boundaries.
---

# Inferring TypeScript return types

Prefer inference for local helpers, async functions and React components. Keep
explicit contracts when callers depend on a stable API or when the user requests
one. Preserve unrelated annotations during targeted edits.

Use these examples to choose where an annotation helps.

### 1. Multiple branches that return differently-shaped object literals

When a function builds object literals across `if` / `switch` / ternary branches and the branches must agree on the same shape, an explicit return type catches drift between branches (extra fields, typos in keys, casing mismatches).

```ts
type State = { isFocused: boolean; latestUpdate: number };

// ✅ Annotation makes the compiler enforce one shape across both branches
function handleNewState(event: WindowEvent): State {
  if (event.type === 'window-blurred') {
    return { isFocused: false, latestUpdate: Date.now() };
  }
  return { isFocused: true, latestUpdate: Date.now() };
}
```

This exception does **not** apply when:

- branches return the same already-typed value (`return user; ... return user;`),
- early returns just narrow types (`if (!x) return null; return x.foo;`),
- branches return primitives that TypeScript already infers as a clean union (`return 'a'; return 'b'` → `'a' | 'b'`).

The trigger is specifically _multiple object literals being constructed inline that must agree_.

### 2. Measured TypeScript performance regressions

If `tsc --extendedDiagnostics` (or equivalent profiling) shows a specific function with an extremely complex inferred return type causing slow type-check, an explicit annotation can short-circuit the inference work.

This is rare and must be backed by measurements. Do not preemptively annotate "in case of perf." If you reach for this exception, leave a comment with the measurement so future maintainers can verify it still applies.

### 3. Recursive or mutually recursive functions

TypeScript cannot always infer the return type of a function that calls itself. If you get `'foo' implicitly has return type 'any'` or recursion-related inference errors, an explicit annotation is the fix.

```ts
type Node = { value: number; children: Node[] };

// ✅ Recursion needs the annotation to break the inference cycle
function sum(node: Node): number {
  return node.value + node.children.reduce((acc, c) => acc + sum(c), 0);
}
```

## What to use instead of a return type

When you want the type to be _narrower_ than raw inference would give, the answer is almost never an annotation. It is one of these:

### `as const` — assert the literal value is the type

Use when a function returns a value that should keep its literal type rather than being widened to `string` / `number` / `boolean`.

```ts
// 🔴 Annotation widens 'yay' to string
function ok(): { status: string; value: string } {
  return { status: 'ok', value: 'yay' };
}

// ✅ as const preserves the literal
function ok() {
  return { status: 'ok', value: 'yay' } as const;
}
```

The caller now sees `{ readonly status: 'ok'; readonly value: 'yay' }`.

### `satisfies` — verify shape without widening

Use when you want the compiler to verify a value matches a contract _and_ keep the precise inferred type. This is the right tool when someone says "I want to make sure this function returns the right shape" — that's almost always satisfies, not an annotation.

```ts
type Result = { status: 'ok' | 'error'; value: unknown };

// 🔴 Annotation widens value to unknown at the call site
function parse(input: string): Result {
  if (input === '') return { status: 'error', value: null };
  return { status: 'ok', value: JSON.parse(input) };
}

// ✅ satisfies verifies the shape but keeps the precise inferred type
function parse(input: string) {
  if (input === '') return { status: 'error', value: null } satisfies Result;
  return { status: 'ok', value: JSON.parse(input) } satisfies Result;
}
```

`satisfies` catches typos and shape drift without overriding the truth — the call site still sees precise types.


## Check the result

Inspect callers before changing an annotation. Return types do not remove
fields from a runtime object. Build the actual response with only the intended
fields and validate it at the boundary. Keep private ledger data out of shared
responses. Check inference with `pnpm typecheck`.

Adapted from the inferring-return-types skill in mms-frontend.
