---
name: structuring-query-keys
description: Query key factory convention for `@repo/query-kit`. Use whenever you author or edit query keys, current plain query-option helpers, or future TanStack `queryOptions`/`infiniteQueryOptions` accessors. Triggers on "쿼리 키", "query key 구조", key-factory edits, and TanStack Query adoption — even when invalidation is not mentioned.
---

# Query Key Factory Convention

Every query in `@repo/query-kit` lives in a **key factory**: one object whose accessors build a single query-key hierarchy from _most generic_ to _most specific_. The hierarchy is not cosmetic — it is the **invalidation cascade**. Invalidating a parent key fuzzy-matches and invalidates every descendant, one-way (parent → child). Shape it wrong and invalidation either misses queries or nukes unrelated ones.

This skill is an internal checklist. Apply it silently while writing the factory; produce the correct version directly and do not narrate the decision tree unless the user asks.

WangBangHouse currently returns plain `{ queryKey, queryFn }` objects from
`@repo/query-kit`. Preserve that representation until TanStack Query is added.
When it is added, wrap leaf accessors with `queryOptions` or
`infiniteQueryOptions` while preserving the same key hierarchy.

## The factory shape

A factory is one object. Each domain gets a triad — a **collection** node and its **leaf**:

```ts
const todoQueries = {
  all: () => ['todos'],
  lists: () => [...todoQueries.all(), 'list'],
  list: (filters: TodoFilters) =>
    infiniteQueryOptions({
      queryKey: [...todoQueries.lists(), filters],
      queryFn: ({ pageParam }) => fetchTodos({ ...filters, page: pageParam }),
      initialPageParam: 1,
      getNextPageParam,
    }),
  details: () => [...todoQueries.all(), 'detail'],
  detail: (id: number) =>
    queryOptions({
      queryKey: [...todoQueries.details(), id],
      queryFn: () => fetchTodo(id),
    }),
};
```

- `all` is the root — the whole domain under one prefix.
- Every accessor spreads its parent (`[...parent(), …]`), so a child key literally _contains_ its parent's key as a prefix. That prefix relationship is what makes the cascade fire.

## Collection vs leaf

The plural/singular split is a rule, not a style choice:

| role           | name                                       | returns                                 | purpose                                                |
| -------------- | ------------------------------------------ | --------------------------------------- | ------------------------------------------------------ |
| **collection** | plural (`lists`, `searchLists`, `details`) | a **key array**                         | a cascade node — an invalidation target, never fetched |
| **leaf**       | singular (`list`, `searchList`, `detail`)  | `queryOptions` / `infiniteQueryOptions` | the query itself — key + fn + config, colocated        |

Separating the key from the function is the mistake the `queryOptions` helper undoes: the key _is_ the set of dependencies the function reads, so they belong together. Returning options from a leaf gives callers automatic type inference (`getQueryData`, `setQueryData`) and lets them spread + override at the call site (`{ ...todoQueries.detail(1), staleTime }`).

A `queryOptions` leaf may sit under an `infiniteQueryOptions` collection prefix (or vice versa). The prefix exists only for cascade grouping — it need not match the leaf's option kind.

## Placement — the name lies

A query's place is decided by its **actual API endpoint + response schema**, never by its surface name. When adding a query:

1. Open the API layer. Read the exact **endpoint** it calls and the **schema** it returns.
2. Find the collection node whose endpoint family + schema match. That node is the query's home.
3. If the surface name points elsewhere, trust the endpoint. The name is overloaded across domains and will mislead.

For WangBangHouse, inspect the matching contract in `packages/api`, the client
request, and the server route together. Place the query under the feature family
whose response contract it actually uses: dashboard, plan, budget, vendors, or
documents.

## Nesting — follow the cascade

To decide whether query **B** nests under collection **A**, apply one directional test:

> Should _every_ invalidation of A also invalidate B?

- **Yes** → B is a strict slice/specialization of A. Nest it: `bByX: () => [...A(), 'x']`, then a leaf under that.
- **No** → keep B a sibling, even when it feels "related".

Relatedness is symmetric and proves nothing. The cascade is one-way, so the test must be one-way.

## Caveats

- **`skipToken`**: when a leaf's query depends on data that may be absent, type the argument as `options | typeof skipToken` and pass `skipToken` straight through as the `queryFn` to disable the query. Keep the key stable.
- **Over-invalidation is cheap**: nesting a tiny picked query under a broad collection costs a negligible refetch. Do not distort the hierarchy to avoid it — a correct cascade wins.
- **Invalidation targets the collection node** (`xxxLists()`) — the exact key that makes a nested cascade fire. Build the hierarchy correctly even when a domain has no invalidation calls yet; it is future-proofing, not dead weight.

## Self-check

Before finishing a factory edit, silently confirm:

1. Collection accessors are plural and return key arrays; leaf accessors return plain query-option objects today and `queryOptions`/`infiniteQueryOptions` after TanStack Query adoption.
2. Every accessor spreads its parent, so each key is a literal prefix chain.
3. Each new query is placed by its endpoint + schema, not its name.
4. Each nesting passes the one-way cascade test — not mere relatedness.
5. Leaves whose input can be absent handle `skipToken`.

If any check fails, fix it before moving on.
